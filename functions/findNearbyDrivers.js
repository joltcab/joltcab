import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * FIND NEARBY DRIVERS - Encontrar conductores cercanos disponibles
 * Usa geolocalización para encontrar conductores en un radio específico
 * Filtra por:
 * - Tipo de servicio
 * - Distancia máxima
 * - Rating mínimo
 * - Estado online
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    const { 
      pickup_lat, 
      pickup_lng,
      service_type_id = null,
      max_distance_km = 10,
      min_rating = 3.0,
      limit = 20
    } = await req.json();

    if (!pickup_lat || !pickup_lng) {
      return Response.json({ error: 'Missing coordinates' }, { status: 400 });
    }

    // 1. Obtener todos los conductores online
    let driversQuery = {
      is_online: true
    };

    // Filtrar por tipo de servicio si se especifica
    if (service_type_id) {
      driversQuery.service_type_id = service_type_id;
    }

    const onlineDrivers = await base44.asServiceRole.entities.DriverProfile.filter(driversQuery);

    // 2. Filtrar por distancia y rating
    const nearbyDrivers = [];

    for (const driver of onlineDrivers) {
      // Verificar que tenga ubicación actual
      if (!driver.current_lat || !driver.current_lng) continue;

      // Verificar rating mínimo
      if (driver.rating < min_rating) continue;

      // Calcular distancia usando fórmula de Haversine
      const R = 6371; // Radio de la Tierra en km
      const dLat = (pickup_lat - driver.current_lat) * Math.PI / 180;
      const dLng = (pickup_lng - driver.current_lng) * Math.PI / 180;
      const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                Math.cos(driver.current_lat * Math.PI / 180) * Math.cos(pickup_lat * Math.PI / 180) *
                Math.sin(dLng/2) * Math.sin(dLng/2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
      const distance = R * c;

      // Si está dentro del radio
      if (distance <= max_distance_km) {
        // Calcular ETA (velocidad promedio 30 km/h en ciudad)
        const eta_minutes = (distance / 30) * 60;

        nearbyDrivers.push({
          driver_email: driver.user_email,
          driver_name: driver.user_email.split('@')[0], // Simplificado
          service_type_id: driver.service_type_id,
          service_type_name: driver.service_type_name,
          current_lat: driver.current_lat,
          current_lng: driver.current_lng,
          distance_km: Math.round(distance * 100) / 100,
          eta_minutes: Math.round(eta_minutes),
          rating: driver.rating,
          total_trips: driver.total_trips,
          vehicle: {
            make: driver.vehicle_make,
            model: driver.vehicle_model,
            year: driver.vehicle_year,
            color: driver.vehicle_color,
            plate: driver.vehicle_plate
          }
        });
      }
    }

    // 3. Ordenar por distancia (más cercano primero)
    nearbyDrivers.sort((a, b) => a.distance_km - b.distance_km);

    // 4. Limitar resultados
    const limitedDrivers = nearbyDrivers.slice(0, limit);

    // 5. Calcular estadísticas
    const avgDistance = limitedDrivers.length > 0 
      ? limitedDrivers.reduce((sum, d) => sum + d.distance_km, 0) / limitedDrivers.length 
      : 0;

    const avgETA = limitedDrivers.length > 0 
      ? limitedDrivers.reduce((sum, d) => sum + d.eta_minutes, 0) / limitedDrivers.length 
      : 0;

    const avgRating = limitedDrivers.length > 0 
      ? limitedDrivers.reduce((sum, d) => sum + d.rating, 0) / limitedDrivers.length 
      : 0;

    return Response.json({
      success: true,
      drivers: limitedDrivers,
      total_found: nearbyDrivers.length,
      returned: limitedDrivers.length,
      statistics: {
        average_distance_km: Math.round(avgDistance * 100) / 100,
        average_eta_minutes: Math.round(avgETA),
        average_rating: Math.round(avgRating * 10) / 10,
        closest_driver_distance_km: limitedDrivers[0]?.distance_km || null,
        closest_driver_eta_minutes: limitedDrivers[0]?.eta_minutes || null
      },
      search_params: {
        pickup_lat,
        pickup_lng,
        max_distance_km,
        min_rating,
        service_type_id
      }
    });

  } catch (error) {
    console.error('Find nearby drivers error:', error);
    return Response.json({ 
      error: error.message || 'Failed to find nearby drivers' 
    }, { status: 500 });
  }
});