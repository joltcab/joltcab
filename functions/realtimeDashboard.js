import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * REALTIME DASHBOARD - Métricas en tiempo real para admin
 * Retorna stats actualizadas cada llamada
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user || user.role !== 'admin') {
      return Response.json({ error: 'Admin only' }, { status: 401 });
    }

    // 1. Stats de viajes
    const activeRides = await base44.entities.Ride.filter({});
    
    const ridesByStatus = {
      requested: activeRides.filter(r => r.status === 'requested').length,
      accepted: activeRides.filter(r => r.status === 'accepted').length,
      in_progress: activeRides.filter(r => r.status === 'in_progress').length,
      completed: activeRides.filter(r => r.status === 'completed').length,
      cancelled: activeRides.filter(r => r.status === 'cancelled').length,
    };

    // 2. Stats de conductores
    const drivers = await base44.entities.DriverProfile.filter({});
    const onlineDrivers = drivers.filter(d => d.is_online);

    // 3. Revenue hoy
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const todayRides = activeRides.filter(r => 
      new Date(r.created_date) >= today && r.status === 'completed'
    );

    const todayRevenue = todayRides.reduce((sum, r) => sum + (r.agreed_price || 0), 0);

    // 4. Usuarios activos (last 24h)
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const activeUsers = await base44.entities.User.filter({});
    const recentUsers = activeUsers.filter(u => 
      new Date(u.updated_date) >= oneDayAgo
    );

    // 5. Alertas
    const alerts = [];

    // Alertas: viajes sin conductor por más de 5 min
    const requestedRides = activeRides.filter(r => r.status === 'requested');
    requestedRides.forEach(r => {
      const minutesWaiting = (Date.now() - new Date(r.created_date)) / 1000 / 60;
      if (minutesWaiting > 5) {
        alerts.push({
          type: 'warning',
          message: `Ride ${r.id} waiting for ${Math.round(minutesWaiting)} minutes`,
          ride_id: r.id
        });
      }
    });

    // Alertas: conductores offline en viaje activo
    const inProgressRides = activeRides.filter(r => r.status === 'in_progress');
    for (const ride of inProgressRides) {
      if (ride.driver_email) {
        const driverProfiles = drivers.filter(d => d.user_email === ride.driver_email);
        if (driverProfiles[0] && !driverProfiles[0].is_online) {
          alerts.push({
            type: 'error',
            message: `Driver ${ride.driver_email} is offline during active ride`,
            ride_id: ride.id
          });
        }
      }
    }

    return Response.json({
      success: true,
      timestamp: new Date().toISOString(),
      stats: {
        rides: {
          total: activeRides.length,
          by_status: ridesByStatus,
          today_completed: todayRides.length
        },
        drivers: {
          total: drivers.length,
          online: onlineDrivers.length,
          offline: drivers.length - onlineDrivers.length,
          online_percentage: Math.round((onlineDrivers.length / drivers.length) * 100) || 0
        },
        revenue: {
          today: Math.round(todayRevenue * 100) / 100,
          average_per_ride: todayRides.length > 0 
            ? Math.round((todayRevenue / todayRides.length) * 100) / 100 
            : 0
        },
        users: {
          total: activeUsers.length,
          active_24h: recentUsers.length
        }
      },
      alerts: alerts,
      top_drivers: onlineDrivers
        .sort((a, b) => (b.rating || 0) - (a.rating || 0))
        .slice(0, 5)
        .map(d => ({
          email: d.user_email,
          rating: d.rating,
          total_trips: d.total_trips
        }))
    });

  } catch (error) {
    console.error('Realtime dashboard error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});