import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * CRON: DAILY REPORTS
 * Runs daily to:
 * - Generate daily revenue report
 * - Calculate driver earnings
 * - Send admin summary email
 * - Update analytics
 * 
 * Setup: Run daily at 11 PM
 */

const CRON_SECRET = Deno.env.get("CRON_SECRET") || "change-this-secret";

Deno.serve(async (req) => {
  try {
    const cronSecret = req.headers.get('X-Cron-Secret');
    if (cronSecret !== CRON_SECRET) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const base44 = createClientFromRequest(req);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Get today's completed rides
    const todayRides = await base44.asServiceRole.entities.Ride.filter({
      status: 'completed'
    });

    const todayCompletedRides = todayRides.filter(ride => {
      const rideDate = new Date(ride.created_date);
      return rideDate >= today && rideDate < tomorrow;
    });

    // Calculate metrics
    const totalRevenue = todayCompletedRides.reduce((sum, ride) => sum + (ride.agreed_price || 0), 0);
    const totalRides = todayCompletedRides.length;
    const averageFare = totalRides > 0 ? totalRevenue / totalRides : 0;

    // Get unique drivers
    const uniqueDrivers = [...new Set(todayCompletedRides.map(r => r.driver_email))];

    // Calculate driver earnings
    for (const driverEmail of uniqueDrivers) {
      const driverRides = todayCompletedRides.filter(r => r.driver_email === driverEmail);
      
      for (const ride of driverRides) {
        const grossAmount = ride.agreed_price || 0;
        const commission = grossAmount * 0.15; // 15% platform fee
        const netAmount = grossAmount - commission;

        // Create earning record
        await base44.asServiceRole.entities.DriverEarning.create({
          driver_email: driverEmail,
          ride_id: ride.id,
          date: today.toISOString().split('T')[0],
          gross_amount: grossAmount,
          commission_percentage: 15,
          commission_amount: commission,
          net_amount: netAmount,
          total_earnings: netAmount,
          payment_status: 'pending'
        });
      }
    }

    // Send admin report
    const reportHtml = `
      <div style="font-family:Arial,Helvetica,sans-serif;max-width:640px;margin:0 auto;color:#1a1a1a;">
        <div style="background:#FFD700;padding:24px;border-radius:12px 12px 0 0;display:flex;align-items:center;gap:16px;">
          <img src="https://media.base44.com/images/public/68f7eae9d9887c2ac98e6d49/03f6f8061_generated_image.png" alt="SubeUp" width="56" height="56" style="border-radius:50%;flex-shrink:0;" />
          <div>
            <h1 style="margin:0;font-size:24px;color:#000;">SubeUp — Daily Report</h1>
            <p style="margin:4px 0 0;color:#333;">${today.toLocaleDateString()}</p>
          </div>
        </div>
        <div style="background:#fff;padding:24px;border:1px solid #eee;border-top:none;border-radius:0 0 12px 12px;">
          <h2 style="margin-top:0;font-size:18px;">Key Metrics</h2>
          <table style="width:100%;border-collapse:collapse;font-size:14px;">
            <tr><td style="padding:6px 0;color:#555;">Total Rides</td><td style="padding:6px 0;font-weight:bold;text-align:right;">${totalRides}</td></tr>
            <tr><td style="padding:6px 0;color:#555;">Total Revenue</td><td style="padding:6px 0;font-weight:bold;text-align:right;">$${totalRevenue.toFixed(2)}</td></tr>
            <tr><td style="padding:6px 0;color:#555;">Average Fare</td><td style="padding:6px 0;font-weight:bold;text-align:right;">$${averageFare.toFixed(2)}</td></tr>
            <tr><td style="padding:6px 0;color:#555;">Active Drivers</td><td style="padding:6px 0;font-weight:bold;text-align:right;">${uniqueDrivers.length}</td></tr>
          </table>
          <h3 style="font-size:16px;margin-top:24px;">Top Performing Drivers</h3>
          <p style="font-size:14px;color:#666;">Check the admin panel for detailed analytics.</p>
        </div>
      </div>
    `;

    await base44.asServiceRole.integrations.Core.SendEmail({
      to: 'admin@subeup.com',
      subject: `SubeUp Daily Report - ${today.toLocaleDateString()}`,
      body: reportHtml
    });

    return Response.json({
      success: true,
      report_date: today.toISOString(),
      metrics: {
        total_rides: totalRides,
        total_revenue: totalRevenue,
        average_fare: averageFare,
        active_drivers: uniqueDrivers.length
      }
    });

  } catch (error) {
    console.error('Daily report cron error:', error);
    return Response.json({ 
      success: false,
      error: error.message 
    }, { status: 500 });
  }
});