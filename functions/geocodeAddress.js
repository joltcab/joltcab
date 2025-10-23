import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * GEOCODE ADDRESS - Convierte dirección en coordenadas y viceversa
 * Features:
 * - Forward geocoding (address → lat/lng)
 * - Reverse geocoding (lat/lng → address)
 * - Place details
 * - Address components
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
      address, // Para forward geocoding
      lat, // Para reverse geocoding
      lng, // Para reverse geocoding
      place_id, // Para obtener detalles de lugar específico
      language, // Idioma de respuesta (en, es, etc.)
      region // Bias de región (US, MX, etc.)
    } = await req.json();

    if (!GOOGLE_MAPS_API_KEY) {
      return Response.json({ 
        error: 'Google Maps API Key not configured' 
      }, { status: 500 });
    }

    let apiUrl;
    const params = new URLSearchParams({
      key: GOOGLE_MAPS_API_KEY,
      language: language || 'en'
    });

    if (region) {
      params.append('region', region);
    }

    // Forward geocoding (address → coordinates)
    if (address) {
      params.append('address', address);
      apiUrl = `https://maps.googleapis.com/maps/api/geocode/json?${params}`;
    }
    // Reverse geocoding (coordinates → address)
    else if (lat && lng) {
      params.append('latlng', `${lat},${lng}`);
      apiUrl = `https://maps.googleapis.com/maps/api/geocode/json?${params}`;
    }
    // Place details
    else if (place_id) {
      params.append('place_id', place_id);
      apiUrl = `https://maps.googleapis.com/maps/api/geocode/json?${params}`;
    }
    else {
      return Response.json({ 
        error: 'Either address, lat/lng, or place_id required' 
      }, { status: 400 });
    }

    const response = await fetch(apiUrl);
    const data = await response.json();

    if (data.status !== 'OK' && data.status !== 'ZERO_RESULTS') {
      return Response.json({ 
        error: `Geocoding API error: ${data.status}`,
        details: data.error_message 
      }, { status: 400 });
    }

    if (data.results.length === 0) {
      return Response.json({ 
        error: 'No results found' 
      }, { status: 404 });
    }

    // Procesar resultados
    const results = data.results.map(result => {
      // Extraer componentes de dirección
      const components = {};
      result.address_components.forEach(component => {
        const type = component.types[0];
        components[type] = {
          long_name: component.long_name,
          short_name: component.short_name
        };
      });

      return {
        formatted_address: result.formatted_address,
        lat: result.geometry.location.lat,
        lng: result.geometry.location.lng,
        place_id: result.place_id,
        types: result.types,
        components: {
          street_number: components.street_number?.long_name,
          route: components.route?.long_name,
          locality: components.locality?.long_name,
          administrative_area_level_1: components.administrative_area_level_1?.short_name,
          country: components.country?.long_name,
          postal_code: components.postal_code?.long_name,
          // Otros componentes útiles
          neighborhood: components.neighborhood?.long_name,
          sublocality: components.sublocality?.long_name,
          premise: components.premise?.long_name
        },
        viewport: result.geometry.viewport,
        location_type: result.geometry.location_type,
        is_airport: result.types.includes('airport'),
        is_train_station: result.types.includes('train_station'),
        is_bus_station: result.types.includes('bus_station')
      };
    });

    // Primer resultado es el más relevante
    const primary = results[0];

    return Response.json({
      success: true,
      result: primary,
      alternatives: results.slice(1),
      result_count: results.length
    });

  } catch (error) {
    console.error('Geocoding error:', error);
    return Response.json({ 
      error: error.message || 'Geocoding failed' 
    }, { status: 500 });
  }
});