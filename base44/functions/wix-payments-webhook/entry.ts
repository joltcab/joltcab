import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';
import jwt from 'npm:jsonwebtoken@9.0.2';

Deno.serve(async (req) => {
  try {
    const body = await req.text();

    // ---- Verify JWT signature (fail closed) ----
    let publicKey = Deno.env.get('WIX_PAYMENTS_WEBHOOK_PUBLIC_KEY') || Deno.env.get('WEBHOOK_PUBLIC_KEY');
    if (!publicKey) {
      console.error('Missing WIX_PAYMENTS_WEBHOOK_PUBLIC_KEY');
      return Response.json({ error: 'Webhook not configured' }, { status: 500 });
    }
    // Env vars sometimes store literal \n instead of real newlines
    if (publicKey.includes('\\n')) {
      publicKey = publicKey.replace(/\\n/g, '\n');
    }

    // Step 1: Verify JWT
    const rawPayload = jwt.verify(body, publicKey, { algorithms: ['RS256'] });

    // Step 2: Parse double-nested JSON
    const event = JSON.parse(rawPayload.data);
    const eventData = JSON.parse(event.data);

    const base44 = createClientFromRequest(req);

    // Step 3: Route by event type
    if (event.eventType === 'wix.ecom.v1.order_approved') {
      const order = eventData.actionEvent.body.order;
      const checkoutId = order.checkoutId;

      // Find subscription by checkout_id
      const subs = await base44.asServiceRole.entities.TenantSubscription.filter({ wix_checkout_id: checkoutId });
      if (subs && subs.length > 0) {
        const sub = subs[0];

        // Extract subscription ID from line items
        let wixSubscriptionId = null;
        for (const lineItem of order.lineItems) {
          if (lineItem.subscriptionInfo) {
            wixSubscriptionId = lineItem.subscriptionInfo.id;
            break;
          }
        }

        await base44.asServiceRole.entities.TenantSubscription.update(sub.id, {
          wix_subscription_id: wixSubscriptionId,
          status: 'active',
          last_invoice_date: new Date().toISOString(),
        });

        // Activate the tenant
        await base44.asServiceRole.entities.Tenant.update(sub.tenant_id, {
          status: 'active',
        });

        console.log(`✅ Subscription activated for tenant ${sub.tenant_id}, wix_sub_id: ${wixSubscriptionId}`);
      } else {
        console.log(`order_approved: no subscription found for checkout_id ${checkoutId}`);
      }
    } else if (
      event.eventType === 'wix.ecom.subscription_contracts.v1.subscription_contract_canceled' ||
      event.eventType === 'wix.ecom.subscription_contracts.v1.subscription_contract_expired'
    ) {
      const subscriptionContract = eventData.actionEvent.body.subscriptionContract;
      const wixSubscriptionId = subscriptionContract.id;

      const subs = await base44.asServiceRole.entities.TenantSubscription.filter({ wix_subscription_id: wixSubscriptionId });
      if (subs && subs.length > 0) {
        const sub = subs[0];
        const isExpired = event.eventType.includes('expired');

        await base44.asServiceRole.entities.TenantSubscription.update(sub.id, {
          status: 'cancelled',
          auto_renew: false,
        });

        await base44.asServiceRole.entities.Tenant.update(sub.tenant_id, {
          status: isExpired ? 'cancelled' : 'suspended',
          suspended_reason: isExpired ? 'Subscription expired' : 'Subscription cancelled',
        });

        console.log(`${isExpired ? 'Subscription expired' : 'Subscription cancelled'} for tenant ${sub.tenant_id}`);
      } else {
        console.log(`No subscription found for wix_subscription_id ${wixSubscriptionId}`);
      }
    } else {
      console.log(`Unhandled webhook event type: ${event.eventType}`);
    }

    return Response.json({ received: true }, { status: 200 });
  } catch (error) {
    console.error('❌ wix-payments-webhook error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});