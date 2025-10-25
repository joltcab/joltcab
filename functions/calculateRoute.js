
import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * CALCULATE ROUTE - Calcula ruta usando Google Directions API
 * Features:
 * - Ruta real por carretera (no línea recta)
 * - Traffic-aware (tiempo real)
 * - Múltiples alternativas
 * - Waypoints support
 * - Distance matrix
 * Lee API key desde SystemConfiguration
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { 
      origin, // { lat, lng } o "address string"
      destination, // { lat, lng } o "address string"
      waypoints, // Array de { lat, lng } opcional
      departure_time, // timestamp o "now"
      alternatives, // boolean - devolver rutas alternativas
      avoid, // Array: ["tolls", "highways", "ferries"]
      traffic_model // "best_guess", "pessimistic", "optimistic"
    } = await req.json();

    if (!origin || !destination) {
      return Response.json({ error: 'Origin and destination required' }, { status: 400 });
    }

    // 🔑 Obtener API key desde SystemConfiguration
    let GOOGLE_MAPS_API_KEY = null;
    try {
      const configs = await base44.asServiceRole.entities.SystemConfiguration.filter({
        config_key: 'google_maps_api_key'
      });
      if (configs.length > 0 && configs[0].config_value) {
        GOOGLE_MAPS_API_KEY = configs[0].config_value;
      }
    } catch (error) {
      console.log('⚠️ Could not read API key from SystemConfiguration:', error.message);
    }
    
    // Fallback si no hay Google Maps API Key
    if (!GOOGLE_MAPS_API_KEY) {
      console.warn('Google Maps API Key not set, using Haversine fallback');
      return haversineFallback(origin, destination);
    }

    // Construir request a Google Directions API
    const params = new URLSearchParams({
      origin: typeof origin === 'string' ? origin : `${origin.lat},${origin.lng}`,
      destination: typeof destination === 'string' ? destination : `${destination.lat},${destination.lng}`,
      key: GOOGLE_MAPS_API_KEY,
      departure_time: departure_time || 'now',
      traffic_model: traffic_model || 'best_guess',
      alternatives: alternatives ? 'true' : 'false',
      mode: 'driving',
      units: 'metric'
    });

    if (waypoints && waypoints.length > 0) {
      const waypointsStr = waypoints
        .map(wp => `${wp.lat},${wp.lng}`)
        .join('|');
      params.append('waypoints', `optimize:true|${waypointsStr}`);
    }

    if (avoid && avoid.length > 0) {
      params.append('avoid', avoid.join('|'));
    }

    const apiUrl = `https://maps.googleapis.com/maps/api/directions/json?${params}`;
    
    const response = await fetch(apiUrl);
    const data = await response.json();

    if (data.status !== 'OK') {
      console.error('Google Directions API error:', data);
      
      // Fallback a Haversine si falla
      if (data.status === 'ZERO_RESULTS' || data.status === 'NOT_FOUND') {
        return haversineFallback(origin, destination);
      }
      
      return Response.json({ 
        error: `Directions API error: ${data.status}`,
        details: data.error_message 
      }, { status: 400 });
    }

    // Procesar rutas
    const routes = data.routes.map(route => {
      // Directions API can return multiple legs if waypoints are provided without 'optimize:true'
      // or if origin/destination implicitly contains waypoints.
      // For simplicity, we typically consider the first leg for the main route summary
      // when multiple legs represent segments of a single main route.
      // If 'optimize:true' is used with waypoints, `route.legs` will contain one leg per segment
      // (e.g., origin to wp1, wp1 to wp2, wp2 to destination).
      // Here, we sum properties from all legs for the main route.
      
      let totalDistanceValue = 0;
      let totalDurationValue = 0;
      let totalDurationTrafficValue = 0;
      let allSteps = [];
      let startAddress = '';
      let endAddress = '';
      let startLocation = null;
      let endLocation = null;

      if (route.legs && route.legs.length > 0) {
        startAddress = route.legs[0].start_address;
        startLocation = route.legs[0].start_location;
        endAddress = route.legs[route.legs.length - 1].end_address;
        endLocation = route.legs[route.legs.length - 1].end_location;

        for (const leg of route.legs) {
          totalDistanceValue += leg.distance ? leg.distance.value : 0;
          totalDurationValue += leg.duration ? leg.duration.value : 0;
          if (leg.duration_in_traffic) {
            totalDurationTrafficValue += leg.duration_in_traffic.value;
          }
          if (leg.steps) {
            allSteps = allSteps.concat(leg.steps.map(step => ({
              distance: step.distance.text,
              duration: step.duration.text,
              instruction: step.html_instructions.replace(/<[^>]*>/g, ''), // Strip HTML
              maneuver: step.maneuver,
              start_location: step.start_location,
              end_location: step.end_location
            })));
          }
        }
      }

      const durationTrafficText = (totalDurationTrafficValue > 0) 
        ? `${Math.ceil(totalDurationTrafficValue / 60)} mins` // Simple conversion for display
        : null;

      return {
        distance_km: totalDistanceValue / 1000,
        distance_text: `${(totalDistanceValue / 1000).toFixed(1)} km`, // Recalculate for consistency
        duration_minutes: Math.ceil(totalDurationValue / 60),
        duration_text: `${Math.ceil(totalDurationValue / 60)} mins`, // Recalculate for consistency
        duration_in_traffic_minutes: (totalDurationTrafficValue > 0)
          ? Math.ceil(totalDurationTrafficValue / 60)
          : null,
        duration_in_traffic_text: durationTrafficText,
        start_address: startAddress,
        end_address: endAddress,
        start_location: startLocation,
        end_location: endLocation,
        polyline: route.overview_polyline ? route.overview_polyline.points : null,
        steps: allSteps,
        warnings: route.warnings,
        via_waypoints: route.via_waypoint || []
      };
    });

    // Seleccionar mejor ruta (primera por defecto)
    const bestRoute = routes[0];

    return Response.json({
      success: true,
      route: bestRoute,
      alternatives: routes.slice(1), // Otras rutas
      traffic_conditions: bestRoute.duration_in_traffic_minutes 
        ? (bestRoute.duration_in_traffic_minutes > bestRoute.duration_minutes * 1.3 ? 'heavy' : 'normal')
        : 'unknown'
    });

  } catch (error) {
    console.error('Calculate route error:', error);
    return Response.json({ 
      error: error.message || 'Failed to calculate route' 
    }, { status: 500 });
  }
});

// Fallback usando Haversine si Google Maps no disponible
function haversineFallback(origin, destination) {
  const originCoords = typeof origin === 'string' ? null : origin;
  const destCoords = typeof destination === 'string' ? null : destination;

  if (!originCoords || !destCoords) {
    return Response.json({ 
      error: 'Coordinates required for Haversine fallback' 
    }, { status: 400 });
  }

  const R = 6371; // Earth radius in km
  const dLat = (destCoords.lat - originCoords.lat) * Math.PI / 180;
  const dLng = (destCoords.lng - originCoords.lng) * Math.PI / 180;
  
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(originCoords.lat * Math.PI / 180) * 
            Math.cos(destCoords.lat * Math.PI / 180) *
            Math.sin(dLng/2) * Math.sin(dLng/2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  const distanceKm = R * c;
  
  // Estimate duration (assuming 40 km/h average)
  const durationMinutes = Math.ceil((distanceKm / 40) * 60);

  return Response.json({
    success: true,
    route: {
      distance_km: distanceKm,
      distance_text: `${distanceKm.toFixed(1)} km`,
      duration_minutes: durationMinutes,
      duration_text: `${durationMinutes} min`,
      duration_in_traffic_minutes: null,
      start_location: originCoords,
      end_location: destCoords,
      polyline: null,
      steps: [],
      warnings: ['Using straight-line distance (Google Maps API not configured)']
    },
    alternatives: [],
    traffic_conditions: 'unknown'
  });
}
