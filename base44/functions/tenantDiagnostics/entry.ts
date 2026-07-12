import { createClientFromRequest } from 'npm:@base44/sdk@0.8.38';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') {
      return Response.json({ error: 'Forbidden — platform admin only' }, { status: 403 });
    }

    const body = await req.json().catch(() => ({}));
    const { tenant_id } = body;
    if (!tenant_id) return Response.json({ error: 'tenant_id is required' }, { status: 400 });

    const svc = base44.asServiceRole;

    // 1. Tenant info
    const tenant = await svc.entities.Tenant.get(tenant_id);

    // 2. Subscription
    const subs = await svc.entities.TenantSubscription.filter({ tenant_id });
    const subscription = subs?.[0] || null;

    // 3. Recent rides (last 100)
    const rides = await svc.entities.Ride.filter({ tenant_id });

    // 4. Drivers
    const drivers = await svc.entities.DriverProfile.filter({ tenant_id });

    // 5. Driver earnings — fetch by driver emails
    const driverEmails = (drivers || []).map(d => d.user_email).filter(Boolean);
    let earnings = [];
    for (const email of driverEmails) {
      try {
        const driverEarnings = await svc.entities.DriverEarning.filter({ driver_email: email });
        earnings = earnings.concat(driverEarnings || []);
      } catch (e) { /* skip */ }
    }

    // 6. Invoices
    const invoices = await svc.entities.Invoice.filter({ user_email: tenant.contact_email }).catch(() => []);

    // ===== AUTO-DETECT ISSUES =====
    const issues = [];
    const now = new Date();
    const thirtyMinAgo = new Date(now.getTime() - 30 * 60 * 1000);
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    // Issue: Subscription problems
    if (subscription) {
      if (subscription.status === 'past_due') {
        issues.push({ severity: 'high', category: 'billing', title: 'Subscription past due', detail: `Tenant subscription is past due. Last invoice: $${subscription.last_invoice_amount || 0}` });
      }
      if (subscription.status === 'cancelled') {
        issues.push({ severity: 'critical', category: 'billing', title: 'Subscription cancelled', detail: 'Tenant subscription is cancelled — service may be interrupted.' });
      }
    } else {
      issues.push({ severity: 'medium', category: 'billing', title: 'No subscription found', detail: 'Tenant has no subscription record.' });
    }

    // Issue: Stuck rides (requested/negotiating for >30 min)
    const stuckRides = (rides || []).filter(r =>
      (r.status === 'requested' || r.status === 'negotiating') &&
      new Date(r.created_date) < thirtyMinAgo
    );
    if (stuckRides.length > 0) {
      issues.push({ severity: 'medium', category: 'rides', title: `${stuckRides.length} stuck ride(s)`, detail: 'Rides in requested/negotiating for over 30 minutes.', ids: stuckRides.map(r => r.id) });
    }

    // Issue: Completed rides without earnings (payment not distributed)
    const completedRides = (rides || []).filter(r => r.status === 'completed');
    const earningRideIds = new Set((earnings || []).map(e => e.ride_id));
    const missingEarnings = completedRides.filter(r => !earningRideIds.has(r.id));
    if (missingEarnings.length > 0) {
      issues.push({ severity: 'high', category: 'payments', title: `${missingEarnings.length} completed ride(s) without earnings`, detail: 'Drivers were not paid for these completed rides.', ids: missingEarnings.map(r => r.id) });
    }

    // Issue: Pending earnings older than 7 days
    const pendingEarnings = (earnings || []).filter(e =>
      e.payment_status === 'pending' &&
      new Date(e.date) < sevenDaysAgo
    );
    if (pendingEarnings.length > 0) {
      const totalPending = pendingEarnings.reduce((sum, e) => sum + (e.total_earnings || 0), 0);
      issues.push({ severity: 'high', category: 'payments', title: `${pendingEarnings.length} unpaid earning(s)`, detail: `Pending driver payments older than 7 days. Total: $${totalPending.toFixed(2)}`, ids: pendingEarnings.map(e => e.id) });
    }

    // Issue: Duplicate ride requests (same passenger, same pickup/dropoff, within 10 min)
    const rideMap = {};
    for (const r of (rides || [])) {
      const key = `${r.passenger_email}|${r.pickup_location}|${r.dropoff_location}`;
      if (!rideMap[key]) rideMap[key] = [];
      rideMap[key].push(r);
    }
    for (const [key, group] of Object.entries(rideMap)) {
      if (group.length > 1) {
        const sorted = group.sort((a, b) => new Date(a.created_date) - new Date(b.created_date));
        for (let i = 1; i < sorted.length; i++) {
          const diff = new Date(sorted[i].created_date) - new Date(sorted[i-1].created_date);
          if (diff < 10 * 60 * 1000) {
            issues.push({ severity: 'high', category: 'payments', title: 'Possible duplicate ride', detail: `Passenger ${sorted[i].passenger_email} has duplicate rides within 10 minutes.`, ids: [sorted[i-1].id, sorted[i].id] });
            break;
          }
        }
      }
    }

    // Issue: Drivers not verified
    const unverifiedDrivers = (drivers || []).filter(d => !d.identity_verified || d.background_check_status !== 'approved');
    if (unverifiedDrivers.length > 0) {
      issues.push({ severity: 'low', category: 'drivers', title: `${unverifiedDrivers.length} unverified driver(s)`, detail: 'Drivers without completed identity or background check verification.' });
    }

    // Summary stats
    const summary = {
      total_rides: (rides || []).length,
      completed_rides: completedRides.length,
      active_drivers: (drivers || []).filter(d => d.registration_status === 'active').length,
      total_drivers: (drivers || []).length,
      total_earnings_paid: (earnings || []).filter(e => e.payment_status === 'paid').reduce((s, e) => s + (e.total_earnings || 0), 0),
      total_earnings_pending: (earnings || []).filter(e => e.payment_status === 'pending').reduce((s, e) => s + (e.total_earnings || 0), 0),
      issues_count: issues.length,
    };

    return Response.json({
      tenant,
      subscription,
      summary,
      issues,
      recent_rides: (rides || []).slice(0, 20).map(r => ({
        id: r.id, status: r.status, passenger_email: r.passenger_email,
        driver_email: r.driver_email, agreed_price: r.agreed_price,
        created_date: r.created_date, pickup_location: r.pickup_location,
      })),
      drivers: (drivers || []).map(d => ({
        id: d.id, user_email: d.user_email, full_name: d.full_name,
        registration_status: d.registration_status, identity_verified: d.identity_verified,
        is_online: d.is_online, rating: d.rating, total_trips: d.total_trips,
      })),
      pending_earnings: pendingEarnings.map(e => ({
        id: e.id, driver_email: e.driver_email, ride_id: e.ride_id,
        total_earnings: e.total_earnings, date: e.date, payment_status: e.payment_status,
      })),
    });
  } catch (error) {
    console.error('tenantDiagnostics error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});