import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * ESTIMATE TRIP - Estimar viaje completo antes de reservar
 * Retorna:
 * - Distancia y duración estimada
 * - Precio calculado para cada tipo de servicio
 * - Conductores disponibles
 * - ETA promedio
 * - Surge pricing si aplica
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { 
      pickup_lat, 
      pickup_lng, 
      dropoff_lat, 
      dropoff_lng,
      city_id,
      scheduled_time = null
    } = await req.json();

    if (!pickup_lat || !pickup_lng || !dropoff_lat || !dropoff_lng) {
      return Response.json({ error: 'Missing coordinates' }, { status: 400 });
    }

    // 1. Calcular distancia y duración usando fórmula de Haversine
    const R = 6371; // Radio de la Tierra en km
    const dLat = (dropoff_lat - pickup_lat) * Math.PI / 180;
    const dLng = (dropoff_lng - pickup_lng) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(pickup_lat * Math.PI / 180) * Math.cos(dropoff_lat * Math.PI / 180) *
              Math.sin(dLng/2) * Math.sin(dLng/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    const distance_km = R * c;

    // Estimar duración (velocidad promedio 40 km/h en ciudad)
    const duration_minutes = (distance_km / 40) * 60;

    // 2. Obtener tipos de servicio activos
    const serviceTypes = await base44.entities.ServiceType.filter({
      business_status: true
    });

    // 3. Calcular precio para cada tipo de servicio
    const priceEstimates = [];

    for (const serviceType of serviceTypes) {
      // Obtener configuración de precios
      const priceConfigs = await base44.entities.PriceConfiguration.filter({
        service_type_id: serviceType.id,
        city_id: city_id,
        business_status: true
      });

      if (priceConfigs[0]) {
        const fareResponse = await base44.functions.invoke('calculateFare', {
          service_type_id: serviceType.id,
          city_id: city_id,
          distance_km: distance_km,
          duration_minutes: duration_minutes,
          scheduled_time: scheduled_time
        });

        if (fareResponse.data?.success) {
          priceEstimates.push({
            service_type: serviceType,
            pricing: fareResponse.data.pricing,
            surge_active: fareResponse.data.pricing.surge_multiplier > 1
          });
        }
      }
    }

    // 4. Encontrar conductores disponibles por tipo de servicio
    const availabilityByType = [];

    for (const serviceType of serviceTypes) {
      const driversResponse = await base44.functions.invoke('findNearbyDrivers', {
        pickup_lat,
        pickup_lng,
        service_type_id: serviceType.id,
        max_distance_km: 10,
        limit: 10
      });

      const driversCount = driversResponse.data?.drivers?.length || 0;
      const avgETA = driversResponse.data?.average_eta || 0;

      availabilityByType.push({
        service_type_id: serviceType.id,
        service_type_name: serviceType.name,
        available_drivers: driversCount,
        average_eta_minutes: avgETA
      });
    }

    // 5. Detectar zonas (si existen)
    let pickup_zone_id = null;
    let dropoff_zone_id = null;

    const zones = await base44.entities.Zone.filter({
      city_id: city_id,
      business_status: true
    });

    // Verificar si pickup/dropoff están dentro de alguna zona (algoritmo simple)
    for (const zone of zones) {
      if (zone.coordinates && zone.coordinates.length > 0) {
        // Aquí iría un algoritmo de punto-en-polígono más sofisticado
        // Por ahora, aproximación simple
        const zoneCenterLat = zone.coordinates.reduce((sum, c) => sum + c.lat, 0) / zone.coordinates.length;
        const zoneCenterLng = zone.coordinates.reduce((sum, c) => sum + c.lng, 0) / zone.coordinates.length;
        
        const distToPickup = Math.sqrt(
          Math.pow(zoneCenterLat - pickup_lat, 2) + 
          Math.pow(zoneCenterLng - pickup_lng, 2)
        ) * 111;
        
        const distToDropoff = Math.sqrt(
          Math.pow(zoneCenterLat - dropoff_lat, 2) + 
          Math.pow(zoneCenterLng - dropoff_lng, 2)
        ) * 111;

        if (distToPickup < 2) pickup_zone_id = zone.id;
        if (distToDropoff < 2) dropoff_zone_id = zone.id;
      }
    }

    // 6. Retornar estimación completa
    return Response.json({
      success: true,
      trip_estimate: {
        distance_km: Math.round(distance_km * 100) / 100,
        duration_minutes: Math.round(duration_minutes),
        pickup_zone_id,
        dropoff_zone_id
      },
      price_estimates: priceEstimates,
      availability: availabilityByType,
      recommended_service: priceEstimates[0]?.service_type?.id || null,
      surge_warning: priceEstimates.some(p => p.surge_active),
      estimated_at: new Date().toISOString()
    });

  } catch (error) {
    console.error('Estimate trip error:', error);
    return Response.json({ 
      error: error.message || 'Failed to estimate trip' 
    }, { status: 500 });
  }
});