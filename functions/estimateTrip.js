import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * ESTIMATE TRIP - Estima tiempo, distancia y costo del viaje
 * Usa Google Maps Distance Matrix API
 */

const GOOGLE_MAPS_API_KEY = Deno.env.get("GOOGLE_MAPS_API_KEY");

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
      service_type_id,
      city_id
    } = await req.json();

    if (!pickup_lat || !pickup_lng || !dropoff_lat || !dropoff_lng) {
      return Response.json({ 
        error: 'Pickup and dropoff locations required' 
      }, { status: 400 });
    }

    // 1. Llamar a Google Maps Distance Matrix API
    const distanceMatrixUrl = new URL('https://maps.googleapis.com/maps/api/distancematrix/json');
    distanceMatrixUrl.searchParams.append('origins', `${pickup_lat},${pickup_lng}`);
    distanceMatrixUrl.searchParams.append('destinations', `${dropoff_lat},${dropoff_lng}`);
    distanceMatrixUrl.searchParams.append('mode', 'driving');
    distanceMatrixUrl.searchParams.append('key', GOOGLE_MAPS_API_KEY);

    const distanceResponse = await fetch(distanceMatrixUrl.toString());
    const distanceData = await distanceResponse.json();

    if (distanceData.status !== 'OK' || !distanceData.rows[0]?.elements[0]) {
      return Response.json({ 
        error: 'Could not calculate route' 
      }, { status: 400 });
    }

    const element = distanceData.rows[0].elements[0];

    if (element.status !== 'OK') {
      return Response.json({ 
        error: 'Route not found' 
      }, { status: 400 });
    }

    // 2. Extraer distancia y duración
    const distance_km = element.distance.value / 1000; // Convertir metros a km
    const duration_minutes = Math.ceil(element.duration.value / 60); // Convertir segundos a minutos

    // 3. Calcular tarifa usando la función calculateFare
    const fareResponse = await base44.functions.invoke('calculateFare', {
      service_type_id,
      city_id,
      distance_km,
      duration_minutes,
      pickup_zone_id: null,
      dropoff_zone_id: null,
      scheduled_time: null,
      waiting_time_minutes: 0,
      promo_code: null
    });

    if (!fareResponse.data?.success) {
      return Response.json({ 
        error: 'Could not calculate fare' 
      }, { status: 400 });
    }

    // 4. Buscar conductores cercanos
    const driversResponse = await base44.functions.invoke('findNearbyDrivers', {
      pickup_lat,
      pickup_lng,
      service_type_id,
      max_distance_km: 15,
      min_rating: 4.0,
      limit: 5
    });

    const availableDrivers = driversResponse.data?.drivers || [];
    const nearestDriver = availableDrivers[0];

    // 5. Calcular ETA del conductor más cercano al pickup
    let driver_eta_minutes = null;
    if (nearestDriver) {
      driver_eta_minutes = nearestDriver.eta_minutes;
    }

    return Response.json({
      success: true,
      estimate: {
        distance: {
          value: distance_km,
          text: element.distance.text,
          unit: 'km'
        },
        duration: {
          value: duration_minutes,
          text: element.duration.text,
          unit: 'minutes'
        },
        fare: fareResponse.data.fare,
        driver_availability: {
          available_drivers: availableDrivers.length,
          nearest_driver_eta: driver_eta_minutes,
          nearest_driver_distance: nearestDriver?.distance_km || null
        },
        route: {
          pickup: { lat: pickup_lat, lng: pickup_lng },
          dropoff: { lat: dropoff_lat, lng: dropoff_lng }
        }
      },
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Estimate trip error:', error);
    return Response.json({ 
      error: error.message || 'Failed to estimate trip' 
    }, { status: 500 });
  }
});