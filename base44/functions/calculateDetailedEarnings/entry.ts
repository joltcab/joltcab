import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * CALCULATE DETAILED EARNINGS - Sistema completo de ganancias
 * Calcula y guarda:
 * - Ganancias por viaje
 * - Comisiones
 * - Tips
 * - Bonos
 * - Deducciones
 * - Tracking diario/semanal/mensual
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
      period = 'today', // today, week, month, all
      start_date = null,
      end_date = null
    } = await req.json();

    // Solo admin puede ver ganancias de otros
    if (driver_email !== user.email && user.role !== 'admin') {
      return Response.json({ error: 'Unauthorized' }, { status: 403 });
    }

    // 1. Obtener viajes completados
    const completedRides = await base44.asServiceRole.entities.Ride.filter({
      driver_email,
      status: 'completed'
    });

    // 2. Filtrar por período
    const now = new Date();
    let filteredRides = completedRides;

    if (period === 'today') {
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      filteredRides = completedRides.filter(r => new Date(r.created_date) >= today);
    } else if (period === 'week') {
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      filteredRides = completedRides.filter(r => new Date(r.created_date) >= weekAgo);
    } else if (period === 'month') {
      const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      filteredRides = completedRides.filter(r => new Date(r.created_date) >= monthAgo);
    } else if (start_date && end_date) {
      filteredRides = completedRides.filter(r => {
        const rideDate = new Date(r.created_date);
        return rideDate >= new Date(start_date) && rideDate <= new Date(end_date);
      });
    }

    // 3. Procesar cada viaje y crear/actualizar DriverEarning
    const processedEarnings = [];
    let totalGross = 0;
    let totalCommission = 0;
    let totalNet = 0;
    let totalTips = 0;
    let totalBonus = 0;
    let totalDeductions = 0;
    let totalEarnings = 0;

    for (const ride of filteredRides) {
      if (!ride.agreed_price) continue;

      const grossAmount = ride.agreed_price;
      // JoltCab no cobra comisión por viaje: el carrier recibe el 100% de la tarifa
      const commissionPercentage = 0;
      const commissionAmount = 0;
      const netAmount = grossAmount;

      // Verificar si ya existe registro de earning para este viaje
      const existingEarnings = await base44.asServiceRole.entities.DriverEarning.filter({
        ride_id: ride.id
      });

      let earning;
      if (existingEarnings[0]) {
        earning = existingEarnings[0];
      } else {
        // Crear nuevo registro
        const rideDate = new Date(ride.created_date);
        const dateStr = rideDate.toISOString().split('T')[0];

        // Calcular tips (si existe campo en ride)
        const tips = ride.tips || 0;

        // Calcular bonus (5 estrellas = $2 bonus)
        const bonus = ride.rating_passenger === 5 ? 2 : 0;

        // Deducciones (si existen multas o daños)
        const deductions = ride.deductions || 0;

        const totalEarning = netAmount + tips + bonus - deductions;

        earning = await base44.asServiceRole.entities.DriverEarning.create({
          driver_email,
          ride_id: ride.id,
          date: dateStr,
          gross_amount: grossAmount,
          commission_percentage: commissionPercentage,
          commission_amount: commissionAmount,
          net_amount: netAmount,
          tips,
          bonus,
          deductions,
          total_earnings: totalEarning,
          payment_status: 'pending'
        });
      }

      processedEarnings.push(earning);

      totalGross += earning.gross_amount;
      totalCommission += earning.commission_amount;
      totalNet += earning.net_amount;
      totalTips += earning.tips;
      totalBonus += earning.bonus;
      totalDeductions += earning.deductions;
      totalEarnings += earning.total_earnings;
    }

    // 4. Calcular estadísticas adicionales
    const avgPerRide = filteredRides.length > 0 ? totalEarnings / filteredRides.length : 0;
    const totalDistance = filteredRides.reduce((sum, r) => sum + (r.distance_km || 0), 0);
    const totalDuration = filteredRides.reduce((sum, r) => sum + (r.duration_minutes || 0), 0);

    // 5. Agrupar ganancias por día
    const earningsByDay = {};
    processedEarnings.forEach(e => {
      if (!earningsByDay[e.date]) {
        earningsByDay[e.date] = {
          date: e.date,
          rides: 0,
          total_earnings: 0,
          tips: 0,
          bonus: 0
        };
      }
      earningsByDay[e.date].rides++;
      earningsByDay[e.date].total_earnings += e.total_earnings;
      earningsByDay[e.date].tips += e.tips;
      earningsByDay[e.date].bonus += e.bonus;
    });

    const dailyBreakdown = Object.values(earningsByDay)
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 30); // Últimos 30 días

    // 6. Calcular pendiente de pago
    const pendingPayments = processedEarnings.filter(e => e.payment_status === 'pending');
    const totalPending = pendingPayments.reduce((sum, e) => sum + e.total_earnings, 0);

    return Response.json({
      success: true,
      driver_email,
      period,
      summary: {
        total_rides: filteredRides.length,
        total_gross: Math.round(totalGross * 100) / 100,
        total_commission: Math.round(totalCommission * 100) / 100,
        total_net: Math.round(totalNet * 100) / 100,
        total_tips: Math.round(totalTips * 100) / 100,
        total_bonus: Math.round(totalBonus * 100) / 100,
        total_deductions: Math.round(totalDeductions * 100) / 100,
        total_earnings: Math.round(totalEarnings * 100) / 100,
        avg_per_ride: Math.round(avgPerRide * 100) / 100,
        total_distance_km: Math.round(totalDistance * 100) / 100,
        total_duration_hours: Math.round((totalDuration / 60) * 100) / 100,
        pending_payment: Math.round(totalPending * 100) / 100
      },
      daily_breakdown: dailyBreakdown,
      currency: 'USD'
    });

  } catch (error) {
    console.error('Calculate detailed earnings error:', error);
    return Response.json({ 
      error: error.message || 'Failed to calculate earnings' 
    }, { status: 500 });
  }
});