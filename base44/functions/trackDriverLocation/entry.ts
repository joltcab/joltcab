import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * TRACK DRIVER LOCATION - Guardar ubicación histórica del conductor
 * Se llama cada 5-10 segundos desde el app del conductor
 * Almacena tracking completo para:
 * - Análisis de rutas
 * - Resolución de disputas
 * - Optimización de rutas
 * - Métricas de conducción
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user || user.role !== 'driver') {
      return Response.json({ error: 'Unauthorized - Driver only' }, { status: 401 });
    }

    const { 
      ride_id,
      latitude,
      longitude,
      heading = null,
      speed = null,
      accuracy = null,
      altitude = null,
      battery_level = null,
      network_type = 'wifi'
    } = await req.json();

    if (!ride_id || !latitude || !longitude) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // 1. Verificar que el viaje existe y pertenece al conductor
    const rides = await base44.entities.Ride.filter({ id: ride_id });
    
    if (!rides[0]) {
      return Response.json({ error: 'Ride not found' }, { status: 404 });
    }

    const ride = rides[0];

    if (ride.driver_email !== user.email) {
      return Response.json({ error: 'Not your ride' }, { status: 403 });
    }

    // 2. Crear registro de ubicación
    const locationRecord = await base44.entities.TripLocation.create({
      ride_id,
      driver_email: user.email,
      latitude,
      longitude,
      heading,
      speed,
      accuracy,
      altitude,
      timestamp: new Date().toISOString(),
      status: ride.status,
      battery_level,
      network_type
    });

    // 3. Actualizar ubicación actual del conductor en DriverProfile
    const drivers = await base44.entities.DriverProfile.filter({
      user_email: user.email
    });

    if (drivers[0]) {
      await base44.entities.DriverProfile.update(drivers[0].id, {
        current_lat: latitude,
        current_lng: longitude,
        driver_heading: heading,
        driver_speed: speed,
        last_location_update: new Date().toISOString()
      });
    }

    // 4. Actualizar ubicación actual en el viaje (para tracking en tiempo real)
    await base44.entities.Ride.update(ride_id, {
      driver_current_lat: latitude,
      driver_current_lng: longitude,
      driver_heading: heading,
      driver_speed: speed
    });

    // 5. Calcular nuevo ETA si está en camino
    let eta_update = null;
    if (ride.status === 'accepted' || ride.status === 'in_progress') {
      const targetLat = ride.status === 'accepted' ? ride.pickup_lat : ride.dropoff_lat;
      const targetLng = ride.status === 'accepted' ? ride.pickup_lng : ride.dropoff_lng;

      const etaResponse = await base44.functions.invoke('calculateETA', {
        from_lat: latitude,
        from_lng: longitude,
        to_lat: targetLat,
        to_lng: targetLng,
        current_speed: speed
      });

      if (etaResponse.data?.success) {
        eta_update = {
          eta_minutes: etaResponse.data.eta_minutes,
          distance_km: etaResponse.data.distance_km
        };
      }
    }

    // 6. Retornar confirmación
    return Response.json({
      success: true,
      location_saved: {
        id: locationRecord.id,
        ride_id,
        timestamp: locationRecord.timestamp,
        coordinates: { latitude, longitude }
      },
      ride_status: ride.status,
      eta_update,
      tracking_active: true
    });

  } catch (error) {
    console.error('Track driver location error:', error);
    return Response.json({ 
      error: error.message || 'Failed to track location' 
    }, { status: 500 });
  }
});