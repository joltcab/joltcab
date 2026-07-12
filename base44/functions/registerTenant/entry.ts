import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

Deno.serve(async (req) => {
  if (req.method !== 'POST') {
    return Response.json({ error: 'Method not allowed' }, { status: 405 });
  }

  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json();

    const {
      company_name,
      legal_name,
      contact_email,
      contact_phone,
      country,
      full_name,
      plan_id,
      subdomain,
      rep_code
    } = body;

    // ---- Validation ----
    if (!company_name || !contact_email || !full_name || !plan_id) {
      return Response.json({ error: 'Faltan campos obligatorios' }, { status: 400 });
    }

    const email = contact_email.toLowerCase().trim();

    // ---- User must already be registered via auth.register() on the frontend ----
    const existing = await base44.asServiceRole.entities.User.filter({ email });
    if (!existing || existing.length === 0) {
      return Response.json({ error: 'Debes registrar tu cuenta primero' }, { status: 400 });
    }

    // ---- Fetch selected plan ----
    const plans = await base44.asServiceRole.entities.SubscriptionPlan.filter({ id: plan_id });
    if (!plans || plans.length === 0) {
      return Response.json({ error: 'El plan seleccionado no es válido' }, { status: 400 });
    }
    const plan = plans[0];

    // ---- Trial dates (30 days free) ----
    const now = new Date();
    const trialEnd = new Date(now);
    trialEnd.setDate(trialEnd.getDate() + 30);
    const billingEnd = new Date(trialEnd);
    billingEnd.setMonth(billingEnd.getMonth() + 1);

    const toDate = (d) => d.toISOString().split('T')[0];

    // ---- Create Tenant ----
    const tenant = await base44.asServiceRole.entities.Tenant.create({
      name: company_name,
      legal_name: legal_name || company_name,
      contact_email: email,
      contact_phone: contact_phone || '',
      country: country || '',
      subdomain: subdomain || '',
      status: 'trial',
      trial_ends_at: trialEnd.toISOString(),
      default_currency: 'USD',
      timezone: 'America/New_York',
      created_by_email: 'self-service'
    });

    // ---- Upgrade the registered user to tenant_admin with tenant_id ----
    const userId = existing[0].id;
    await base44.asServiceRole.entities.User.update(userId, {
      role: 'tenant_admin',
      tenant_id: tenant.id,
      full_name,
      phone: contact_phone || '',
      country: country || ''
    });

    // ---- Create subscription (trial) ----
    const subscription = await base44.asServiceRole.entities.TenantSubscription.create({
      tenant_id: tenant.id,
      tenant_name: tenant.name,
      plan_id: plan.id,
      plan_name: plan.name,
      pricing_model: plan.pricing_model,
      status: 'trial',
      billing_period_start: toDate(now),
      billing_period_end: toDate(billingEnd),
      next_billing_date: toDate(trialEnd),
      auto_renew: true,
      period_active_drivers: 0,
      period_rides: 0,
      period_revenue: 0,
      period_commission_earned: 0,
      last_invoice_amount: 0
    });

    // ---- Process representative referral (if rep_code provided) ----
    if (rep_code) {
      try {
        const reps = await base44.asServiceRole.entities.PlatformRep.filter({ rep_code });
        if (reps && reps.length > 0) {
          const rep = reps[0];
          if (rep.status === 'active' && rep.verification_status === 'approved') {
            await base44.asServiceRole.entities.PlatformReferral.create({
              rep_email: rep.user_email,
              rep_code: rep.rep_code,
              referral_type: 'company',
              referred_email: email,
              referred_name: full_name,
              tenant_id: tenant.id,
              tenant_name: tenant.name,
              commission_type: 'direct',
              commission_rate: rep.commission_rate || 0.01,
              status: 'active',
              total_commission_earned: 0,
              total_rides_attributed: 0,
              qualified_date: new Date().toISOString()
            });
            await base44.asServiceRole.entities.PlatformRep.update(rep.id, {
              total_referrals: (rep.total_referrals || 0) + 1,
              active_referrals: (rep.active_referrals || 0) + 1
            });
          }
        }
      } catch (e) {
        console.log('Referral processing failed:', e.message);
      }
    }

    // ---- Send welcome email ----
    try {
      await base44.asServiceRole.integrations.Core.SendEmail({
        to: email,
        subject: `Bienvenido a JoltCab — Tu prueba de 30 días está activa`,
        body: `
          <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #FFD700;">¡Bienvenido, ${full_name}! 🎉</h2>
            <p>Tu empresa <strong>${company_name}</strong> ha sido creada en el plan <strong>${plan.name}</strong>.</p>
            <p>Tu prueba gratuita de <strong>30 días</strong> ya está activa. Tienes acceso completo al sistema:</p>
            <ul>
              <li>Gestión de flota y conductores</li>
              <li>Dispatch en tiempo real</li>
              <li>Cuentas corporativas y de hoteles</li>
              <li>Facturación y reportes</li>
              <li>App de pasajeros y conductores</li>
            </ul>
            <p><strong>La prueba termina el:</strong> ${trialEnd.toLocaleDateString('es-MX')}</p>
            <p>Después de la prueba, se cobrará automáticamente el primer mes según tu plan.</p>
            <p>Te enviamos un correo con un código de verificación. Úsalo para activar tu cuenta y comenzar a operar.</p>
          </div>
        `
      });
    } catch (e) {
      console.log('Welcome email failed:', e.message);
    }

    return Response.json({
      success: true,
      tenant_id: tenant.id,
      user_id: userId,
      subscription_id: subscription.id,
      plan_name: plan.name,
      trial_ends_at: trialEnd.toISOString()
    });

  } catch (error) {
    console.error('❌ Tenant registration error:', error);
    return Response.json({ error: error.message || 'Registration failed' }, { status: 500 });
  }
});