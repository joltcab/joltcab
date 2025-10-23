import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * CALCULATE ETA - Calcula ETA en tiempo real
 * Usa Google Maps Distance Matrix con traffic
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
      from_lat, 
      from_lng, 
      to_lat, 
      to_lng,
      use_traffic = true
    } = await req.json();

    if (!from_lat || !from_lng || !to_lat || !to_lng) {
      return Response.json({ 
        error: 'Origin and destination required' 
      }, { status: 400 });
    }

    // Llamar a Google Maps Distance Matrix API con tráfico
    const distanceMatrixUrl = new URL('https://maps.googleapis.com/maps/api/distancematrix/json');
    distanceMatrixUrl.searchParams.append('origins', `${from_lat},${from_lng}`);
    distanceMatrixUrl.searchParams.append('destinations', `${to_lat},${to_lng}`);
    distanceMatrixUrl.searchParams.append('mode', 'driving');
    distanceMatrixUrl.searchParams.append('departure_time', 'now');
    
    if (use_traffic) {
      distanceMatrixUrl.searchParams.append('traffic_model', 'best_guess');
    }
    
    distanceMatrixUrl.searchParams.append('key', GOOGLE_MAPS_API_KEY);

    const response = await fetch(distanceMatrixUrl.toString());
    const data = await response.json();

    if (data.status !== 'OK' || !data.rows[0]?.elements[0]) {
      return Response.json({ 
        error: 'Could not calculate ETA' 
      }, { status: 400 });
    }

    const element = data.rows[0].elements[0];

    if (element.status !== 'OK') {
      return Response.json({ 
        error: 'Route not found' 
      }, { status: 400 });
    }

    const distance_km = element.distance.value / 1000;
    const duration_seconds = element.duration.value;
    const duration_minutes = Math.ceil(duration_seconds / 60);
    
    // Si hay información de tráfico, usarla
    const duration_in_traffic_seconds = element.duration_in_traffic?.value || duration_seconds;
    const duration_in_traffic_minutes = Math.ceil(duration_in_traffic_seconds / 60);

    // Calcular hora estimada de llegada
    const eta = new Date(Date.now() + (duration_in_traffic_seconds * 1000));

    return Response.json({
      success: true,
      eta: {
        distance_km: Math.round(distance_km * 100) / 100,
        distance_text: element.distance.text,
        duration_minutes: duration_in_traffic_minutes,
        duration_text: element.duration_in_traffic?.text || element.duration.text,
        eta_timestamp: eta.toISOString(),
        eta_formatted: eta.toLocaleTimeString('en-US', { 
          hour: 'numeric', 
          minute: '2-digit' 
        }),
        has_traffic_data: !!element.duration_in_traffic,
        traffic_delay_minutes: Math.ceil((duration_in_traffic_seconds - duration_seconds) / 60)
      },
      route: {
        from: { lat: from_lat, lng: from_lng },
        to: { lat: to_lat, lng: to_lng }
      },
      calculated_at: new Date().toISOString()
    });

  } catch (error) {
    console.error('Calculate ETA error:', error);
    return Response.json({ 
      error: error.message || 'Failed to calculate ETA' 
    }, { status: 500 });
  }
});