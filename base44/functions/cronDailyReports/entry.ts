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
      <h1>Daily Report - ${today.toLocaleDateString()}</h1>
      <h2>Key Metrics</h2>
      <ul>
        <li><strong>Total Rides:</strong> ${totalRides}</li>
        <li><strong>Total Revenue:</strong> $${totalRevenue.toFixed(2)}</li>
        <li><strong>Average Fare:</strong> $${averageFare.toFixed(2)}</li>
        <li><strong>Active Drivers:</strong> ${uniqueDrivers.length}</li>
      </ul>
      <h3>Top Performing Drivers</h3>
      <p>Check the admin panel for detailed analytics.</p>
    `;

    await base44.asServiceRole.integrations.Core.SendEmail({
      to: 'admin@joltcab.com',
      subject: `JoltCab Daily Report - ${today.toLocaleDateString()}`,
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