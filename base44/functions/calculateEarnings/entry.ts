import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * CALCULATE EARNINGS - Calcular ganancias de conductores
 * Calcula:
 * - Ganancias diarias
 * - Ganancias semanales
 * - Ganancias mensuales
 * - Ganancias pendientes de pago
 * - Ganancias ya pagadas
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { 
      driver_email = user.email,
      period = 'all', // today, week, month, all
      start_date = null,
      end_date = null
    } = await req.json();

    // Solo admin puede ver ganancias de otros conductores
    if (driver_email !== user.email && user.role !== 'admin') {
      return Response.json({ error: 'Unauthorized' }, { status: 403 });
    }

    // 1. Obtener todos los viajes completados del conductor
    const completedRides = await base44.asServiceRole.entities.Ride.filter({
      driver_email: driver_email,
      status: 'completed'
    });

    // 2. Filtrar por período
    let filteredRides = completedRides;
    const now = new Date();

    if (period === 'today') {
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      filteredRides = completedRides.filter(r => 
        new Date(r.created_date) >= today
      );
    } else if (period === 'week') {
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      filteredRides = completedRides.filter(r => 
        new Date(r.created_date) >= weekAgo
      );
    } else if (period === 'month') {
      const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      filteredRides = completedRides.filter(r => 
        new Date(r.created_date) >= monthAgo
      );
    } else if (start_date && end_date) {
      filteredRides = completedRides.filter(r => {
        const rideDate = new Date(r.created_date);
        return rideDate >= new Date(start_date) && rideDate <= new Date(end_date);
      });
    }

    // 3. Calcular ganancias
    let totalGross = 0;
    let totalNet = 0;
    let platformFee = 0;
    const rideBreakdown = [];

    filteredRides.forEach(ride => {
      if (ride.agreed_price) {
        const gross = ride.agreed_price;
        const driverShare = gross; // 100% para el conductor
        const platform = 0; // la plataforma gana por el acceso, no por viaje

        totalGross += gross;
        totalNet += driverShare;
        platformFee += platform;

        rideBreakdown.push({
          ride_id: ride.id,
          date: ride.created_date,
          from: ride.pickup_location,
          to: ride.dropoff_location,
          gross: gross,
          net: driverShare,
          fee: platform
        });
      }
    });

    // 4. Obtener transacciones de pago ya procesadas
    const paidTransactions = await base44.asServiceRole.entities.Transaction.filter({
      user_email: driver_email,
      type: 'commission',
      status: 'completed'
    });

    const totalPaidOut = paidTransactions.reduce((sum, t) => sum + t.amount, 0);
    const pendingPayout = totalNet - totalPaidOut;

    // 5. Estadísticas adicionales
    const avgPerRide = filteredRides.length > 0 ? totalNet / filteredRides.length : 0;
    const totalDistance = filteredRides.reduce((sum, r) => sum + (r.distance_km || 0), 0);
    const totalDuration = filteredRides.reduce((sum, r) => sum + (r.duration_minutes || 0), 0);

    // 6. Ganancias por día (últimos 7 días)
    const dailyEarnings = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const dayStart = new Date(date.getFullYear(), date.getMonth(), date.getDate());
      const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000);

      const dayRides = completedRides.filter(r => {
        const rideDate = new Date(r.created_date);
        return rideDate >= dayStart && rideDate < dayEnd;
      });

      const dayEarnings = dayRides.reduce((sum, r) => 
        sum + (r.agreed_price ? r.agreed_price * 0.85 : 0), 0
      );

      dailyEarnings.push({
        date: dayStart.toISOString().split('T')[0],
        earnings: dayEarnings,
        rides: dayRides.length
      });
    }

    return Response.json({
      success: true,
      driver_email: driver_email,
      period: period,
      summary: {
        total_rides: filteredRides.length,
        total_gross: Math.round(totalGross * 100) / 100,
        total_net: Math.round(totalNet * 100) / 100,
        platform_fee: Math.round(platformFee * 100) / 100,
        paid_out: Math.round(totalPaidOut * 100) / 100,
        pending_payout: Math.round(pendingPayout * 100) / 100,
        avg_per_ride: Math.round(avgPerRide * 100) / 100,
        total_distance_km: Math.round(totalDistance * 100) / 100,
        total_duration_hours: Math.round((totalDuration / 60) * 100) / 100
      },
      daily_earnings: dailyEarnings,
      ride_breakdown: rideBreakdown.slice(0, 50), // Últimas 50 para no sobrecargar
      currency: 'USD'
    });

  } catch (error) {
    console.error('Calculate earnings error:', error);
    return Response.json({ 
      error: error.message || 'Failed to calculate earnings' 
    }, { status: 500 });
  }
});