import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user || user.role !== 'admin') {
      return Response.json({ error: 'Forbidden — admin only' }, { status: 403 });
    }

    // Fetch all active/trial subscriptions
    const subscriptions = await base44.asServiceRole.entities.TenantSubscription.filter({
      status: { $in: ['active', 'trial'] }
    });

    if (subscriptions.length === 0) {
      return Response.json({ generated: 0, message: 'No active subscriptions to invoice' });
    }

    // Fetch plans and tenants for lookup
    const plans = await base44.asServiceRole.entities.SubscriptionPlan.list();
    const planMap = {};
    plans.forEach(p => { planMap[p.id] = p; });

    const tenants = await base44.asServiceRole.entities.Tenant.list();
    const tenantMap = {};
    tenants.forEach(t => { tenantMap[t.id] = t; });

    const now = new Date();
    const year = now.getFullYear();
    const results = [];

    for (let i = 0; i < subscriptions.length; i++) {
      const sub = subscriptions[i];
      const plan = planMap[sub.plan_id];
      const tenant = tenantMap[sub.tenant_id];

      if (!plan || !tenant) {
        results.push({ tenant_id: sub.tenant_id, error: 'Missing plan or tenant' });
        continue;
      }

      // Calculate invoice amount based on pricing model
      const baseFee = plan.base_fee ?? 90;
      let usageFee = 0;
      let usageLine = '';

      if (sub.pricing_model === 'per_driver') {
        const drivers = sub.period_active_drivers || 0;
        usageFee = drivers * (plan.per_driver_fee || 0);
        usageLine = drivers + ' drivers × $' + (plan.per_driver_fee || 0) + '/driver';
      } else if (sub.pricing_model === 'flat_fleet') {
        usageFee = plan.fleet_flat_fee || 0;
        usageLine = 'Flat fleet (up to ' + (plan.max_drivers || '∞') + ' drivers)';
      } else if (sub.pricing_model === 'commission') {
        usageFee = sub.period_commission_earned || 0;
        const ratePct = ((plan.commission_rate || 0) * 100).toFixed(1);
        usageLine = ratePct + '% commission on $' + (sub.period_revenue || 0).toFixed(2);
      }

      const totalAmount = baseFee + usageFee;
      const invoiceNumber = 'INV-' + year + '-' + String(i + 1).padStart(4, '0');

      const periodStart = sub.billing_period_start || new Date(now.getFullYear(), now.getMonth() - 1, 1).toISOString().split('T')[0];
      const periodEnd = sub.billing_period_end || new Date(now.getFullYear(), now.getMonth(), 0).toISOString().split('T')[0];

      // Create invoice record
      await base44.asServiceRole.entities.Invoice.create({
        invoice_number: invoiceNumber,
        user_email: tenant.contact_email,
        billing_period_start: periodStart,
        billing_period_end: periodEnd,
        amount: totalAmount,
        currency: tenant.default_currency || 'USD',
        status: 'pending',
        total_trips: sub.period_rides || 0,
        notes: plan.name + ' plan | Base: $' + baseFee + ' | ' + usageLine
      });

      // Advance billing period and reset usage counters
      const nextStart = new Date(now);
      const nextEnd = new Date(now);
      nextEnd.setMonth(nextEnd.getMonth() + 1);

      await base44.asServiceRole.entities.TenantSubscription.update(sub.id, {
        period_active_drivers: 0,
        period_rides: 0,
        period_revenue: 0,
        period_commission_earned: 0,
        last_invoice_amount: totalAmount,
        last_invoice_date: now.toISOString(),
        billing_period_start: nextStart.toISOString().split('T')[0],
        billing_period_end: nextEnd.toISOString().split('T')[0],
        next_billing_date: nextEnd.toISOString().split('T')[0],
        status: sub.status === 'trial' ? 'active' : sub.status
      });

      // Send branded invoice email
      const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"></head><body style="margin:0;padding:0;background:#f4f4f5;font-family:Helvetica,Arial,sans-serif;">
<div style="max-width:600px;margin:0 auto;padding:32px 16px;">
<div style="background:#000;border-radius:12px 12px 0 0;padding:24px;text-align:center;">
<h1 style="color:#FFD700;margin:0;font-size:24px;font-weight:800;">JoltCab</h1>
<p style="color:#fff;margin:4px 0 0;font-size:14px;">Monthly Invoice</p>
</div>
<div style="background:#fff;border-radius:0 0 12px 12px;padding:32px;">
<p style="color:#71717a;margin:0 0 4px;font-size:13px;">Invoice Number</p>
<p style="color:#000;margin:0 0 24px;font-size:18px;font-weight:700;">${invoiceNumber}</p>
<p style="color:#71717a;margin:0 0 4px;font-size:13px;">Billed To</p>
<p style="color:#000;margin:0 0 24px;font-size:16px;font-weight:600;">${tenant.name}</p>
<table style="width:100%;border-collapse:collapse;margin:0 0 24px;">
<tr style="border-bottom:1px solid #e4e4e7;"><td style="padding:12px 0;color:#71717a;font-size:14px;">Base fee (${plan.name})</td><td style="padding:12px 0;text-align:right;color:#000;font-size:14px;font-weight:600;">$${baseFee.toFixed(2)}</td></tr>
<tr style="border-bottom:1px solid #e4e4e7;"><td style="padding:12px 0;color:#71717a;font-size:14px;">Usage (${usageLine})</td><td style="padding:12px 0;text-align:right;color:#000;font-size:14px;font-weight:600;">$${usageFee.toFixed(2)}</td></tr>
<tr><td style="padding:16px 0;color:#000;font-size:16px;font-weight:800;">Total</td><td style="padding:16px 0;text-align:right;color:#000;font-size:20px;font-weight:800;">$${totalAmount.toFixed(2)}</td></tr>
</table>
<div style="background:#fef3c7;border-radius:8px;padding:16px;margin:0 0 24px;">
<p style="margin:0;color:#92400e;font-size:13px;">Billing period: ${periodStart} → ${periodEnd}</p>
<p style="margin:4px 0 0;color:#92400e;font-size:13px;">Trips this period: ${sub.period_rides || 0}</p>
</div>
<p style="color:#71717a;margin:0;font-size:13px;line-height:1.6;">Your subscription has been renewed. Payment will be processed using your default payment method.</p>
</div>
<p style="text-align:center;color:#a1a1aa;margin:24px 0 0;font-size:12px;">© ${year} JoltCab Hub · Automated invoice</p>
</div></body></html>`;

      await base44.asServiceRole.integrations.Core.SendEmail({
        to: tenant.contact_email,
        subject: 'JoltCab Invoice ' + invoiceNumber + ' — ' + tenant.name,
        body: html
      });

      results.push({ tenant: tenant.name, invoice: invoiceNumber, amount: totalAmount, plan: plan.name });
    }

    return Response.json({ generated: results.length, invoices: results });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});