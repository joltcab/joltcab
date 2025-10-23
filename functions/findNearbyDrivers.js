import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * FIND NEARBY DRIVERS - Encuentra conductores disponibles cercanos
 * Considera:
 * - Distancia máxima (configurable)
 * - Estado online
 * - Tipo de servicio
 * - Calificación mínima
 * - Documentos verificados
 */

// Función para calcular distancia entre dos puntos (Haversine formula)
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Radio de la Tierra en km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c; // Distancia en km
}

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
      service_type_id,
      max_distance_km = 10, // 10km por defecto
      min_rating = 4.0,
      limit = 10
    } = await req.json();

    if (!pickup_lat || !pickup_lng) {
      return Response.json({ 
        error: 'Pickup location required' 
      }, { status: 400 });
    }

    // 1. Obtener todos los conductores online
    const allDrivers = await base44.asServiceRole.entities.DriverProfile.filter({
      is_online: true
    });

    if (allDrivers.length === 0) {
      return Response.json({
        success: true,
        drivers: [],
        message: 'No drivers currently online'
      });
    }

    // 2. Filtrar por tipo de servicio si se especifica
    let drivers = allDrivers;
    if (service_type_id) {
      drivers = drivers.filter(d => d.service_type_id === service_type_id);
    }

    // 3. Filtrar por calificación mínima
    drivers = drivers.filter(d => (d.rating || 5) >= min_rating);

    // 4. Verificar que tengan documentos aprobados
    const driversWithDocs = [];
    for (const driver of drivers) {
      const documents = await base44.asServiceRole.entities.Document.filter({
        user_email: driver.user_email,
        status: 'approved'
      });

      // Requiere al menos 2 documentos aprobados (licencia + registro)
      if (documents.length >= 2) {
        driversWithDocs.push(driver);
      }
    }

    // 5. Calcular distancia y filtrar
    const driversWithDistance = driversWithDocs
      .filter(driver => driver.current_lat && driver.current_lng)
      .map(driver => {
        const distance = calculateDistance(
          pickup_lat,
          pickup_lng,
          driver.current_lat,
          driver.current_lng
        );

        return {
          ...driver,
          distance_km: Math.round(distance * 100) / 100,
          eta_minutes: Math.ceil(distance / 0.5) // Asumiendo 30 km/h promedio
        };
      })
      .filter(driver => driver.distance_km <= max_distance_km)
      .sort((a, b) => a.distance_km - b.distance_km)
      .slice(0, limit);

    // 6. Obtener info adicional de cada conductor
    const driversWithInfo = await Promise.all(
      driversWithDistance.map(async (driver) => {
        // Obtener user info
        const users = await base44.asServiceRole.entities.User.filter({
          email: driver.user_email
        });

        const user = users[0];

        return {
          driver_id: driver.id,
          driver_email: driver.user_email,
          driver_name: user?.full_name || 'Driver',
          driver_phone: user?.phone || '',
          vehicle: {
            make: driver.vehicle_make,
            model: driver.vehicle_model,
            year: driver.vehicle_year,
            color: driver.vehicle_color,
            plate: driver.vehicle_plate,
            seats: driver.vehicle_seats
          },
          location: {
            lat: driver.current_lat,
            lng: driver.current_lng,
            last_update: driver.last_location_update
          },
          distance_km: driver.distance_km,
          eta_minutes: driver.eta_minutes,
          rating: driver.rating || 5,
          total_trips: driver.total_trips || 0,
          service_type_id: driver.service_type_id,
          service_type_name: driver.service_type_name || 'JoltCab'
        };
      })
    );

    return Response.json({
      success: true,
      drivers: driversWithInfo,
      count: driversWithInfo.length,
      search_params: {
        pickup_location: { lat: pickup_lat, lng: pickup_lng },
        max_distance_km,
        min_rating,
        service_type_id: service_type_id || 'any'
      }
    });

  } catch (error) {
    console.error('Find nearby drivers error:', error);
    return Response.json({ 
      error: error.message || 'Failed to find drivers' 
    }, { status: 500 });
  }
});