import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * UPDATE DRIVER LOCATION - Actualiza ubicación del conductor
 * Se llama desde la app móvil cada 5-10 segundos cuando está online
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user || user.role !== 'driver') {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { 
      latitude, 
      longitude, 
      heading = 0,      // Dirección en grados (0-360)
      speed = 0,        // Velocidad en km/h
      accuracy = 10     // Precisión en metros
    } = await req.json();

    if (!latitude || !longitude) {
      return Response.json({ 
        error: 'Location required' 
      }, { status: 400 });
    }

    // 1. Obtener perfil del conductor
    const drivers = await base44.entities.DriverProfile.filter({
      user_email: user.email
    });

    if (!drivers[0]) {
      return Response.json({ 
        error: 'Driver profile not found' 
      }, { status: 404 });
    }

    const driver = drivers[0];

    // 2. Actualizar ubicación del conductor
    await base44.entities.DriverProfile.update(driver.id, {
      current_lat: latitude,
      current_lng: longitude,
      driver_heading: heading,
      driver_speed: speed,
      last_location_update: new Date().toISOString()
    });

    // 3. Si tiene un viaje activo, actualizar también la ubicación del viaje
    const activeRides = await base44.entities.Ride.filter({
      driver_email: user.email,
      status: 'in_progress'
    });

    if (activeRides[0]) {
      const ride = activeRides[0];
      
      await base44.entities.Ride.update(ride.id, {
        driver_current_lat: latitude,
        driver_current_lng: longitude,
        driver_heading: heading,
        driver_speed: speed
      });

      // Enviar notificación push al pasajero (si está implementado)
      try {
        await base44.functions.invoke('sendNotification', {
          user_email: ride.passenger_email,
          type: 'driver_location_update',
          title: 'Driver Location Updated',
          message: 'Your driver is on the way',
          data: {
            ride_id: ride.id,
            driver_lat: latitude,
            driver_lng: longitude,
            driver_heading: heading,
            driver_speed: speed
          }
        });
      } catch (notifError) {
        console.log('Could not send notification:', notifError.message);
      }
    }

    return Response.json({
      success: true,
      location: {
        latitude,
        longitude,
        heading,
        speed,
        accuracy,
        timestamp: new Date().toISOString()
      },
      active_ride: activeRides[0]?.id || null
    });

  } catch (error) {
    console.error('Update driver location error:', error);
    return Response.json({ 
      error: error.message || 'Failed to update location' 
    }, { status: 500 });
  }
});