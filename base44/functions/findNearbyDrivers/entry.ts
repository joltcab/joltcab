import { createClientFromRequest } from 'npm:@base44/sdk@0.8.38';
import { getAccessEmails } from '../../shared/driverAccess.ts';

/**
 * FIND NEARBY DRIVERS - Encontrar conductores cercanos disponibles
 * Usa geolocalización para encontrar conductores en un radio específico
 * Filtra por:
 * - Tipo de servicio
 * - Distancia máxima
 * - Rating mínimo
 * - Estado online
 * - Empresa (tenant_id): aislamiento entre compañías
 * - Estado registrado: el conductor solo puede recoger en su estado registrado
 * - Dirección verificada: conductores sin dirección verificada no reciben trabajo
 */

async function reverseGeocodeState(lat, lng, base44) {
  let GOOGLE_MAPS_API_KEY = null;
  try {
    const configs = await base44.asServiceRole.entities.SystemConfiguration.filter({
      config_key: 'google_maps_api_key'
    });
    if (configs[0]) GOOGLE_MAPS_API_KEY = configs[0].config_value;
  } catch (e) {
    console.log('⚠️ Could not read Google Maps API key:', e.message);
  }

  if (GOOGLE_MAPS_API_KEY) {
    try {
      const response = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${GOOGLE_MAPS_API_KEY}&language=en`
      );
      const data = await response.json();
      if (data.status === 'OK' && data.results.length > 0) {
        const components = {};
        data.results[0].address_components.forEach(c => {
          components[c.types[0]] = c.long_name;
        });
        return components.administrative_area_level_1 || null;
      }
    } catch (e) {
      console.log('⚠️ Google reverse geocode failed:', e.message);
    }
  }

  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&addressdetails=1&accept-language=en`,
      { headers: { 'User-Agent': 'JoltCab-DriverMatch/1.0' } }
    );
    const data = await response.json();
    const addr = data.address || {};
    return addr.state || null;
  } catch (e) {
    console.log('⚠️ Nominatim reverse geocode failed:', e.message);
  }

  return null;
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    const { 
      pickup_lat, 
      pickup_lng,
      service_type_id = null,
      max_distance_km = 10,
      min_rating = 3.0,
      limit = 20,
      tenant_id = null,
      pickup_state = null,
      enforce_state_restriction = true
    } = await req.json();

    if (!pickup_lat || !pickup_lng) {
      return Response.json({ error: 'Missing coordinates' }, { status: 400 });
    }

    // Determinar el estado del pickup si no se proporciona
    let targetState = pickup_state;
    if (!targetState && enforce_state_restriction) {
      console.log('🔍 Reverse geocoding pickup location to determine state...');
      targetState = await reverseGeocodeState(pickup_lat, pickup_lng, base44);
      console.log('📍 Pickup state determined:', targetState);
    }

    // 1. Construir query - conductores online
    let driversQuery = {
      is_online: true
    };

    if (service_type_id) {
      driversQuery.service_type_id = service_type_id;
    }

    // Filtrar por empresa (tenant) - aislamiento entre compañías
    if (tenant_id) {
      driversQuery.tenant_id = tenant_id;
    }

    const onlineDrivers = await base44.asServiceRole.entities.DriverProfile.filter(driversQuery);

    // 1.5. Filtrar conductores sin acceso activo (suscripción o pase del día)
    const driverEmails = onlineDrivers.map((d) => d.user_email).filter(Boolean);
    const accessEmails = await getAccessEmails(base44, driverEmails);

    // 2. Filtrar por distancia, rating, estado registrado y dirección verificada
    const nearbyDrivers = [];

    for (const driver of onlineDrivers) {
      if (!accessEmails.has(driver.user_email)) continue;
      if (!driver.current_lat || !driver.current_lng) continue;
      if (driver.rating < min_rating) continue;

      // Restricción de estado: el conductor debe estar registrado en el estado del pickup
      if (enforce_state_restriction) {
        if (!driver.address_verified || !driver.registered_state) {
          console.log(`⚠️ Driver ${driver.user_email} skipped: address not verified`);
          continue;
        }
        if (targetState && driver.registered_state !== targetState) {
          console.log(`⚠️ Driver ${driver.user_email} skipped: registered in ${driver.registered_state}, pickup in ${targetState}`);
          continue;
        }
      }

      // Calcular distancia usando fórmula de Haversine
      const R = 6371;
      const dLat = (pickup_lat - driver.current_lat) * Math.PI / 180;
      const dLng = (pickup_lng - driver.current_lng) * Math.PI / 180;
      const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                Math.cos(driver.current_lat * Math.PI / 180) * Math.cos(pickup_lat * Math.PI / 180) *
                Math.sin(dLng/2) * Math.sin(dLng/2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
      const distance = R * c;

      if (distance <= max_distance_km) {
        const eta_minutes = (distance / 30) * 60;

        nearbyDrivers.push({
          driver_email: driver.user_email,
          driver_name: driver.user_email.split('@')[0],
          driver_id: driver.id,
          tenant_id: driver.tenant_id,
          service_type_id: driver.service_type_id,
          service_type_name: driver.service_type_name,
          current_lat: driver.current_lat,
          current_lng: driver.current_lng,
          registered_state: driver.registered_state,
          registered_county: driver.registered_county,
          address_verified: driver.address_verified,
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

    // 3. Ordenar por distancia
    nearbyDrivers.sort((a, b) => a.distance_km - b.distance_km);

    // 4. Limitar resultados
    const limitedDrivers = nearbyDrivers.slice(0, limit);

    // 5. Estadísticas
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
      pickup_state: targetState,
      tenant_filter: tenant_id,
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
        service_type_id,
        tenant_id,
        enforce_state_restriction
      }
    });

  } catch (error) {
    console.error('Find nearby drivers error:', error);
    return Response.json({ 
      error: error.message || 'Failed to find nearby drivers' 
    }, { status: 500 });
  }
});