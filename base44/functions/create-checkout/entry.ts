import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

Deno.serve(async (req) => {
  if (req.method !== 'POST') {
    return Response.json({ error: 'Method not allowed' }, { status: 405 });
  }

  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    if (user.role !== 'tenant_admin' || !user.tenant_id) {
      return Response.json({ error: 'Only company admins can activate billing' }, { status: 403 });
    }

    const origin = req.headers.get('Origin') || req.headers.get('origin') || 'https://app.joltcab.app';

    // Find tenant's subscription
    const subs = await base44.entities.TenantSubscription.filter({ tenant_id: user.tenant_id });
    if (!subs || subs.length === 0) {
      return Response.json({ error: 'No subscription found for your company' }, { status: 404 });
    }
    const subscription = subs[0];

    // Get plan details
    const plans = await base44.entities.SubscriptionPlan.filter({ id: subscription.plan_id });
    if (!plans || plans.length === 0) {
      return Response.json({ error: 'Plan not found' }, { status: 404 });
    }
    const plan = plans[0];

    // Calculate monthly recurring price
    let monthlyPrice = plan.base_fee || 90;
    if (subscription.pricing_model === 'per_driver') {
      monthlyPrice += (plan.per_driver_fee || 0);
    } else if (subscription.pricing_model === 'flat_fleet') {
      monthlyPrice += (plan.fleet_flat_fee || 0);
    }
    // commission model: base fee only — commission earned from rides, invoiced separately

    if (monthlyPrice < 0.50) {
      return Response.json({ error: 'Charge amount must be at least $0.50' }, { status: 400 });
    }

    const WIX_API_KEY = Deno.env.get('WIX_PAYMENTS_API_KEY');
    const WIX_SITE_ID = Deno.env.get('WIX_PAYMENTS_SITE_ID');

    if (!WIX_API_KEY || !WIX_SITE_ID) {
      console.error('Missing WIX_PAYMENTS_API_KEY or WIX_PAYMENTS_SITE_ID');
      return Response.json({ error: 'Payment provider not configured' }, { status: 500 });
    }

    const nameParts = (user.full_name || '').split(' ');
    const firstName = nameParts[0] || '';
    const lastName = nameParts.slice(1).join(' ') || '';

    // Create Wix checkout session with 30-day free trial, then monthly billing
    const checkoutResponse = await fetch(
      'https://www.wixapis.com/payments/platform/v1/checkout-sessions/construct',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': WIX_API_KEY,
          'wix-site-id': WIX_SITE_ID,
        },
        body: JSON.stringify({
          cart: {
            items: [{
              name: `${plan.name} — Monthly Subscription`,
              quantity: 1,
              price: monthlyPrice.toFixed(2),
              subscriptionInfo: {
                subscriptionSettings: {
                  frequency: 'MONTH',
                  freeTrialPeriod: {
                    frequency: 'DAY',
                    interval: 30,
                  },
                },
                title: `${plan.name} Plan`,
                description: `Monthly subscription for the ${plan.name} plan. Includes a 30-day free trial, then $${monthlyPrice.toFixed(2)}/month.`,
              },
            }],
            customerInfo: {
              email: user.email,
              firstName,
              lastName,
            },
          },
          callbackUrls: {
            postFlowUrl: `${origin}/Billing`,
            thankYouPageUrl: `${origin}/Billing`,
          },
        }),
      }
    );

    if (!checkoutResponse.ok) {
      const errorData = await checkoutResponse.json().catch(() => ({}));
      console.error('Wix checkout error:', JSON.stringify(errorData));
      const errorMsg = errorData?.details?.applicationError?.description
        || errorData?.message
        || 'Failed to create checkout session';
      return Response.json({ error: errorMsg }, { status: 500 });
    }

    const data = await checkoutResponse.json();
    const checkoutSession = data.checkoutSession;

    // Persist checkout_id so the webhook can correlate this session to the subscription
    await base44.entities.TenantSubscription.update(subscription.id, {
      wix_checkout_id: checkoutSession.id,
    });

    return Response.json({
      success: true,
      redirectUrl: checkoutSession.redirectUrl,
      checkoutId: checkoutSession.id,
      monthlyPrice: monthlyPrice.toFixed(2),
    });

  } catch (error) {
    console.error('❌ create-checkout error:', error);
    return Response.json({ error: error.message || 'Checkout failed' }, { status: 500 });
  }
});