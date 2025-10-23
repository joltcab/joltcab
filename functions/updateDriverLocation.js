import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * UPDATE DRIVER LOCATION - Actualizar ubicación del conductor en tiempo real
 * Actualiza:
 * - Ubicación actual (lat, lng)
 * - Dirección/heading
 * - Velocidad
 * - Timestamp
 * - Si tiene viaje activo, actualiza también el ride tracking
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user || user.role !== 'driver') {
      return Response.json({ error: 'Unauthorized - Driver only' }, { status: 401 });
    }

    const { 
      lat, 
      lng,
      heading = null, // 0-360 grados
      speed = null, // km/h
      accuracy = null // metros
    } = await req.json();

    if (!lat || !lng) {
      return Response.json({ error: 'Missing coordinates' }, { status: 400 });
    }

    // 1. Actualizar ubicación en DriverProfile
    const drivers = await base44.entities.DriverProfile.filter({
      user_email: user.email
    });

    if (!drivers[0]) {
      return Response.json({ error: 'Driver profile not found' }, { status: 404 });
    }

    await base44.entities.DriverProfile.update(drivers[0].id, {
      current_lat: lat,
      current_lng: lng,
      driver_heading: heading,
      driver_speed: speed,
      last_location_update: new Date().toISOString()
    });

    // 2. Verificar si tiene viaje activo
    const activeRides = await base44.entities.Ride.filter({
      driver_email: user.email,
      status: 'in_progress'
    });

    let updatedRide = null;

    if (activeRides[0]) {
      const ride = activeRides[0];

      // Actualizar ubicación del conductor en el viaje
      await base44.entities.Ride.update(ride.id, {
        driver_current_lat: lat,
        driver_current_lng: lng,
        driver_heading: heading,
        driver_speed: speed
      });

      // Calcular nuevo ETA al destino
      const etaResponse = await base44.functions.invoke('calculateETA', {
        from_lat: lat,
        from_lng: lng,
        to_lat: ride.dropoff_lat,
        to_lng: ride.dropoff_lng
      });

      updatedRide = {
        ride_id: ride.id,
        passenger_email: ride.passenger_email,
        new_eta_minutes: etaResponse.data?.eta_minutes || null,
        distance_to_destination_km: etaResponse.data?.distance_km || null
      };

      // Notificar al pasajero cada 30 segundos (controlar en frontend)
      // La notificación real se enviaría desde el frontend o un servicio de polling
    }

    // 3. Retornar confirmación
    return Response.json({
      success: true,
      location_updated: {
        lat,
        lng,
        heading,
        speed,
        accuracy,
        timestamp: new Date().toISOString()
      },
      active_ride: updatedRide,
      driver_status: drivers[0].is_online ? 'online' : 'offline'
    });

  } catch (error) {
    console.error('Update driver location error:', error);
    return Response.json({ 
      error: error.message || 'Failed to update location' 
    }, { status: 500 });
  }
});