import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * ASSIGN DRIVER - Asignar conductor automáticamente a un viaje
 * Algoritmo de matching inteligente que considera:
 * - Distancia al pickup
 * - Rating del conductor
 * - Número de viajes completados
 * - Tiempo desde última asignación
 * - Preferencias del pasajero
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { 
      ride_id,
      prefer_closest = true, // Priorizar cercanía
      prefer_highest_rated = false, // Priorizar rating
      max_wait_time_minutes = 10 // Máximo tiempo de espera aceptable
    } = await req.json();

    if (!ride_id) {
      return Response.json({ error: 'Ride ID required' }, { status: 400 });
    }

    // 1. Obtener información del viaje
    const rides = await base44.entities.Ride.filter({ id: ride_id });
    
    if (!rides[0]) {
      return Response.json({ error: 'Ride not found' }, { status: 404 });
    }

    const ride = rides[0];

    // Verificar que el viaje está en estado solicitado
    if (ride.status !== 'requested') {
      return Response.json({ 
        error: 'Ride must be in requested status',
        current_status: ride.status 
      }, { status: 400 });
    }

    // 2. Encontrar conductores disponibles
    const driversResponse = await base44.functions.invoke('findNearbyDrivers', {
      pickup_lat: ride.pickup_lat,
      pickup_lng: ride.pickup_lng,
      service_type_id: ride.service_type_id,
      max_distance_km: 15,
      min_rating: 3.0,
      limit: 50,
      tenant_id: ride.tenant_id
    });

    const availableDrivers = driversResponse.data?.drivers || [];

    if (availableDrivers.length === 0) {
      return Response.json({ 
        error: 'No drivers available',
        message: 'Please try again in a few moments'
      }, { status: 404 });
    }

    // 3. Filtrar por tiempo de espera máximo
    const suitableDrivers = availableDrivers.filter(d => 
      d.eta_minutes <= max_wait_time_minutes
    );

    if (suitableDrivers.length === 0) {
      return Response.json({ 
        error: 'No drivers available within acceptable wait time',
        closest_driver_eta: availableDrivers[0]?.eta_minutes
      }, { status: 404 });
    }

    // 4. Calcular score para cada conductor
    const scoredDrivers = suitableDrivers.map(driver => {
      let score = 0;

      // Factor distancia (40% del score)
      const distanceScore = Math.max(0, 100 - (driver.distance_km * 10));
      score += distanceScore * 0.4;

      // Factor rating (30% del score)
      const ratingScore = (driver.rating / 5) * 100;
      score += ratingScore * 0.3;

      // Factor experiencia (20% del score)
      const experienceScore = Math.min(100, driver.total_trips * 2);
      score += experienceScore * 0.2;

      // Factor tiempo de espera (10% del score)
      const waitTimeScore = Math.max(0, 100 - (driver.eta_minutes * 5));
      score += waitTimeScore * 0.1;

      // Ajustar según preferencias
      if (prefer_closest) {
        score += distanceScore * 0.2; // Bonus para cercanos
      }
      if (prefer_highest_rated) {
        score += ratingScore * 0.2; // Bonus para mejor rating
      }

      return {
        ...driver,
        match_score: Math.round(score)
      };
    });

    // 5. Ordenar por score
    scoredDrivers.sort((a, b) => b.match_score - a.match_score);

    // 6. Seleccionar mejor conductor
    const bestDriver = scoredDrivers[0];

    // 7. Asignar conductor al viaje
    await base44.entities.Ride.update(ride_id, {
      driver_email: bestDriver.driver_email,
      status: 'accepted'
    });

    // 8. Notificar al conductor
    await base44.functions.invoke('sendNotification', {
      user_email: bestDriver.driver_email,
      type: 'ride_request',
      title: '🚗 New Ride Request',
      message: `New ride from ${ride.pickup_location} to ${ride.dropoff_location}`,
      action_url: `/pages/DriverDashboard?ride_id=${ride_id}`,
      data: { 
        ride_id,
        passenger_email: ride.passenger_email,
        pickup_location: ride.pickup_location
      }
    });

    // 9. Notificar al pasajero
    await base44.functions.invoke('sendNotification', {
      user_email: ride.passenger_email,
      type: 'ride_accepted',
      title: '✅ Driver Found!',
      message: `Your driver is ${bestDriver.eta_minutes} minutes away`,
      action_url: `/pages/TrackRide?ride_id=${ride_id}`,
      data: { 
        ride_id,
        driver_email: bestDriver.driver_email,
        eta_minutes: bestDriver.eta_minutes
      }
    });

    return Response.json({
      success: true,
      assigned_driver: {
        email: bestDriver.driver_email,
        name: bestDriver.driver_name,
        rating: bestDriver.rating,
        total_trips: bestDriver.total_trips,
        vehicle: bestDriver.vehicle,
        eta_minutes: bestDriver.eta_minutes,
        distance_km: bestDriver.distance_km,
        match_score: bestDriver.match_score
      },
      ride_status: 'accepted',
      alternatives_count: scoredDrivers.length - 1
    });

  } catch (error) {
    console.error('Assign driver error:', error);
    return Response.json({ 
      error: error.message || 'Failed to assign driver' 
    }, { status: 500 });
  }
});