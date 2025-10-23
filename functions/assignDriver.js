import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * ASSIGN DRIVER - Asigna conductor automáticamente a un viaje
 * Algoritmo:
 * 1. Buscar conductores cercanos
 * 2. Filtrar por disponibilidad y documentos
 * 3. Ordenar por distancia y rating
 * 4. Asignar al mejor conductor
 * 5. Enviar notificaciones
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    // Puede ser llamado por admin o sistema
    const user = await base44.auth.me();
    if (!user || (user.role !== 'admin' && user.role !== 'user')) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { ride_id } = await req.json();

    if (!ride_id) {
      return Response.json({ error: 'Ride ID required' }, { status: 400 });
    }

    // 1. Obtener información del viaje
    const rides = await base44.asServiceRole.entities.Ride.filter({ id: ride_id });
    
    if (!rides[0]) {
      return Response.json({ error: 'Ride not found' }, { status: 404 });
    }

    const ride = rides[0];

    if (ride.status !== 'requested') {
      return Response.json({ 
        error: 'Ride already assigned or completed',
        current_status: ride.status 
      }, { status: 400 });
    }

    // 2. Obtener service_type_id y city_id del viaje
    // Asumiendo que ya están en el ride, si no, obtenerlos de la ubicación
    const service_type_id = ride.service_type_id || null;
    const city_id = ride.city_id || null;

    // 3. Buscar conductores cercanos
    const driversResponse = await base44.functions.invoke('findNearbyDrivers', {
      pickup_lat: ride.pickup_lat,
      pickup_lng: ride.pickup_lng,
      service_type_id,
      max_distance_km: 15,
      min_rating: 4.0,
      limit: 10
    });

    if (!driversResponse.data?.success || driversResponse.data.drivers.length === 0) {
      // No hay conductores disponibles
      await base44.asServiceRole.entities.Ride.update(ride.id, {
        status: 'cancelled',
        cancellation_reason: 'No drivers available'
      });

      // Notificar al pasajero
      await base44.functions.invoke('sendNotification', {
        user_email: ride.passenger_email,
        type: 'ride_cancelled',
        title: 'Ride Cancelled',
        message: 'No drivers available at the moment. Please try again.',
        data: { ride_id: ride.id }
      });

      return Response.json({
        success: false,
        message: 'No drivers available',
        ride_id: ride.id,
        status: 'cancelled'
      });
    }

    // 4. Seleccionar el mejor conductor (primero por distancia)
    const selectedDriver = driversResponse.data.drivers[0];

    // 5. Asignar conductor al viaje
    await base44.asServiceRole.entities.Ride.update(ride.id, {
      driver_email: selectedDriver.driver_email,
      status: 'accepted',
      driver_current_lat: selectedDriver.location.lat,
      driver_current_lng: selectedDriver.location.lng
    });

    // 6. Enviar notificación al conductor
    await base44.functions.invoke('sendNotification', {
      user_email: selectedDriver.driver_email,
      type: 'ride_request',
      title: 'New Ride Request',
      message: `New ride from ${ride.pickup_location} to ${ride.dropoff_location}`,
      data: { 
        ride_id: ride.id,
        pickup_lat: ride.pickup_lat,
        pickup_lng: ride.pickup_lng,
        dropoff_lat: ride.dropoff_lat,
        dropoff_lng: ride.dropoff_lng
      }
    });

    // 7. Enviar notificación al pasajero
    await base44.functions.invoke('sendNotification', {
      user_email: ride.passenger_email,
      type: 'ride_accepted',
      title: 'Driver Assigned',
      message: `${selectedDriver.driver_name} is on the way! ETA: ${selectedDriver.eta_minutes} min`,
      data: { 
        ride_id: ride.id,
        driver_name: selectedDriver.driver_name,
        driver_phone: selectedDriver.driver_phone,
        vehicle: selectedDriver.vehicle,
        eta_minutes: selectedDriver.eta_minutes
      }
    });

    return Response.json({
      success: true,
      message: 'Driver assigned successfully',
      ride: {
        ride_id: ride.id,
        status: 'accepted',
        driver: {
          email: selectedDriver.driver_email,
          name: selectedDriver.driver_name,
          phone: selectedDriver.driver_phone,
          rating: selectedDriver.rating,
          vehicle: selectedDriver.vehicle,
          eta_minutes: selectedDriver.eta_minutes,
          distance_km: selectedDriver.distance_km
        }
      }
    });

  } catch (error) {
    console.error('Assign driver error:', error);
    return Response.json({ 
      error: error.message || 'Failed to assign driver' 
    }, { status: 500 });
  }
});