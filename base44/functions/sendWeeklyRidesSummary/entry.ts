import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

/**
 * WEEKLY RIDES SUMMARY
 * Generates a 7-day summary of completed rides and emails it to every admin.
 * Triggered by a scheduled automation (Mondays 9:00 AM) or callable manually.
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    // Optional manual override of the window end date via JSON body
    const body = await req.json().catch(() => ({}));
    const endDate = body.end_date ? new Date(body.end_date) : new Date();
    endDate.setHours(23, 59, 59, 999);

    const startDate = new Date(endDate);
    startDate.setDate(startDate.getDate() - 6);
    startDate.setHours(0, 0, 0, 0);

    // Fetch admins
    const admins = await base44.asServiceRole.entities.User.filter({ role: 'admin' });
    if (!admins || admins.length === 0) {
      return Response.json({ success: true, emailed: 0, reason: 'no admins' });
    }

    // Fetch completed rides in the window (filter by status, then narrow by date in-memory)
    const completed = await base44.asServiceRole.entities.Ride.filter(
      { status: 'completed' },
      '-created_date',
      1000
    );

    const weekRides = completed.filter((r) => {
      const d = new Date(r.created_date);
      return d >= startDate && d <= endDate;
    });

    // --- Metrics ---
    const totalRides = weekRides.length;
    const totalRevenue = weekRides.reduce((s, r) => s + (r.agreed_price || 0), 0);
    const averageFare = totalRides > 0 ? totalRevenue / totalRides : 0;
    const totalDistance = weekRides.reduce((s, r) => s + (r.distance_km || 0), 0);
    const totalDuration = weekRides.reduce((s, r) => s + (r.duration_minutes || 0), 0);

    const uniqueDrivers = [...new Set(weekRides.map((r) => r.driver_email).filter(Boolean))];
    const uniquePassengers = [...new Set(weekRides.map((r) => r.passenger_email).filter(Boolean))];

    // Average rating (from passenger ratings of drivers)
    const ratings = weekRides.map((r) => r.rating_passenger).filter((n) => typeof n === 'number' && n > 0);
    const avgRating = ratings.length > 0 ? ratings.reduce((s, n) => s + n, 0) / ratings.length : 0;

    // Top 5 drivers by completed-ride count
    const driverCounts = {};
    weekRides.forEach((r) => {
      if (!r.driver_email) return;
      driverCounts[r.driver_email] = (driverCounts[r.driver_email] || 0) + 1;
    });
    const topDrivers = Object.entries(driverCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    // Top 5 routes
    const routeCounts = {};
    weekRides.forEach((r) => {
      if (!r.pickup_location || !r.dropoff_location) return;
      const key = `${r.pickup_location} → ${r.dropoff_location}`;
      routeCounts[key] = (routeCounts[key] || 0) + 1;
    });
    const topRoutes = Object.entries(routeCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    // Payment method breakdown
    const paymentBreakdown = { cash: 0, card: 0, wallet: 0 };
    weekRides.forEach((r) => {
      if (r.payment_method && paymentBreakdown[r.payment_method] != null) {
        paymentBreakdown[r.payment_method] += 1;
      }
    });

    const fmt = (n) => Number(n || 0).toFixed(2);
    const dateLabel = `${startDate.toLocaleDateString()} - ${endDate.toLocaleDateString()}`;

    const topDriversRows = topDrivers.length
      ? topDrivers.map(([email, count], i) => `<tr><td style="padding:6px 12px;border:1px solid #eee;">${i + 1}</td><td style="padding:6px 12px;border:1px solid #eee;">${email}</td><td style="padding:6px 12px;border:1px solid #eee;text-align:right;">${count}</td></tr>`).join('')
      : `<tr><td colspan="3" style="padding:6px 12px;border:1px solid #eee;text-align:center;color:#888;">No data</td></tr>`;

    const topRoutesRows = topRoutes.length
      ? topRoutes.map(([route, count]) => `<tr><td style="padding:6px 12px;border:1px solid #eee;">${route}</td><td style="padding:6px 12px;border:1px solid #eee;text-align:right;">${count}</td></tr>`).join('')
      : `<tr><td colspan="2" style="padding:6px 12px;border:1px solid #eee;text-align:center;color:#888;">No data</td></tr>`;

    const html = `
      <div style="font-family:Arial,Helvetica,sans-serif;max-width:640px;margin:0 auto;color:#1a1a1a;">
        <div style="background:#FFD700;padding:24px;border-radius:12px 12px 0 0;display:flex;align-items:center;gap:16px;">
          <img src="https://media.base44.com/images/public/68f7eae9d9887c2ac98e6d49/03f6f8061_generated_image.png" alt="SubeUp" width="56" height="56" style="border-radius:50%;flex-shrink:0;" />
          <div>
            <h1 style="margin:0;font-size:24px;color:#000;">SubeUp — Weekly Rides Summary</h1>
            <p style="margin:4px 0 0;color:#333;">${dateLabel}</p>
          </div>
        </div>
        <div style="background:#fff;padding:24px;border:1px solid #eee;border-top:none;border-radius:0 0 12px 12px;">
          <h2 style="margin-top:0;font-size:18px;">Key Metrics</h2>
          <table style="width:100%;border-collapse:collapse;font-size:14px;">
            <tr><td style="padding:6px 0;color:#555;">Total Completed Rides</td><td style="padding:6px 0;font-weight:bold;text-align:right;">${totalRides}</td></tr>
            <tr><td style="padding:6px 0;color:#555;">Total Revenue</td><td style="padding:6px 0;font-weight:bold;text-align:right;">$${fmt(totalRevenue)}</td></tr>
            <tr><td style="padding:6px 0;color:#555;">Average Fare</td><td style="padding:6px 0;font-weight:bold;text-align:right;">$${fmt(averageFare)}</td></tr>
            <tr><td style="padding:6px 0;color:#555;">Total Distance</td><td style="padding:6px 0;font-weight:bold;text-align:right;">${fmt(totalDistance)} km</td></tr>
            <tr><td style="padding:6px 0;color:#555;">Total Duration</td><td style="padding:6px 0;font-weight:bold;text-align:right;">${fmt(totalDuration)} min</td></tr>
            <tr><td style="padding:6px 0;color:#555;">Unique Drivers</td><td style="padding:6px 0;font-weight:bold;text-align:right;">${uniqueDrivers.length}</td></tr>
            <tr><td style="padding:6px 0;color:#555;">Unique Passengers</td><td style="padding:6px 0;font-weight:bold;text-align:right;">${uniquePassengers.length}</td></tr>
            <tr><td style="padding:6px 0;color:#555;">Average Rating</td><td style="padding:6px 0;font-weight:bold;text-align:right;">${fmt(avgRating)} ⭐</td></tr>
          </table>

          <h2 style="font-size:18px;margin-top:24px;">Payment Methods</h2>
          <p style="font-size:14px;">💵 Cash: ${paymentBreakdown.cash} &nbsp;•&nbsp; 💳 Card: ${paymentBreakdown.card} &nbsp;•&nbsp; 👛 Wallet: ${paymentBreakdown.wallet}</p>

          <h2 style="font-size:18px;margin-top:24px;">Top Drivers</h2>
          <table style="width:100%;border-collapse:collapse;font-size:14px;">
            <thead><tr><th style="padding:6px 12px;border:1px solid #eee;text-align:left;background:#fafafa;">#</th><th style="padding:6px 12px;border:1px solid #eee;text-align:left;background:#fafafa;">Driver</th><th style="padding:6px 12px;border:1px solid #eee;text-align:right;background:#fafafa;">Rides</th></tr></thead>
            <tbody>${topDriversRows}</tbody>
          </table>

          <h2 style="font-size:18px;margin-top:24px;">Top Routes</h2>
          <table style="width:100%;border-collapse:collapse;font-size:14px;">
            <thead><tr><th style="padding:6px 12px;border:1px solid #eee;text-align:left;background:#fafafa;">Route</th><th style="padding:6px 12px;border:1px solid #eee;text-align:right;background:#fafafa;">Rides</th></tr></thead>
            <tbody>${topRoutesRows}</tbody>
          </table>

          <p style="margin-top:24px;font-size:13px;color:#888;">This report was generated automatically. Open the admin dashboard for full details.</p>
        </div>
      </div>
    `;

    const subject = `SubeUp Weekly Summary — ${dateLabel} (${totalRides} rides, $${fmt(totalRevenue)})`;

    let emailed = 0;
    const failures = [];
    await Promise.all(admins.map(async (admin) => {
      if (!admin.email) return;
      try {
        await base44.asServiceRole.integrations.Core.SendEmail({
          to: admin.email,
          subject,
          body: html,
          from_name: 'SubeUp Reports',
        });
        emailed += 1;
      } catch (e) {
        failures.push({ email: admin.email, error: e.message });
      }
    }));

    return Response.json({
      success: true,
      period: { start: startDate.toISOString(), end: endDate.toISOString() },
      metrics: {
        total_rides: totalRides,
        total_revenue: totalRevenue,
        average_fare: averageFare,
        unique_drivers: uniqueDrivers.length,
        unique_passengers: uniquePassengers.length,
        average_rating: avgRating,
        payment_breakdown: paymentBreakdown,
      },
      emailed,
      email_failures: failures,
    });
  } catch (error) {
    return Response.json({ success: false, error: error.message }, { status: 500 });
  }
});