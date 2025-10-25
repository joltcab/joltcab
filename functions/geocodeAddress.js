import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * GEOCODE ADDRESS - Convierte dirección en coordenadas y viceversa
 * Usa múltiples servicios con fallback automático
 */

const GOOGLE_MAPS_API_KEY = Deno.env.get("GOOGLE_MAPS_API_KEY");

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    
    // Verificar autenticación
    const isAuth = await base44.auth.isAuthenticated();
    if (!isAuth) {
      return Response.json({ 
        success: false,
        error: 'Unauthorized' 
      }, { status: 401 });
    }

    const { 
      address,
      lat,
      lng,
      language,
    } = await req.json();

    console.log('🔍 Geocoding request:', { address, lat, lng, hasApiKey: !!GOOGLE_MAPS_API_KEY });

    // Opción 1: Usar Google Maps si hay API key
    if (GOOGLE_MAPS_API_KEY && address) {
      try {
        console.log('📡 Trying Google Maps API...');
        const params = new URLSearchParams({
          address: address,
          key: GOOGLE_MAPS_API_KEY,
          language: language || 'en'
        });

        const apiUrl = `https://maps.googleapis.com/maps/api/geocode/json?${params}`;
        const response = await fetch(apiUrl);
        const data = await response.json();

        console.log('📥 Google API status:', data.status);

        if (data.status === 'OK' && data.results.length > 0) {
          const results = data.results.map(result => {
            const components = {};
            result.address_components.forEach(component => {
              const type = component.types[0];
              components[type] = component.long_name;
            });

            return {
              formatted_address: result.formatted_address,
              lat: result.geometry.location.lat,
              lng: result.geometry.location.lng,
              place_id: result.place_id,
              types: result.types,
              components: {
                locality: components.locality,
                administrative_area_level_1: components.administrative_area_level_1,
                administrative_area_level_2: components.administrative_area_level_2,
                country: components.country,
                postal_code: components.postal_code,
              }
            };
          });

          console.log('✅ Google Maps succeeded');
          return Response.json({
            success: true,
            result: results[0],
            alternatives: results.slice(1),
            result_count: results.length,
            source: 'google'
          });
        }
      } catch (error) {
        console.log('⚠️ Google Maps failed, trying fallback...', error.message);
      }
    }

    // Opción 2: Fallback a Nominatim (OpenStreetMap) - NO requiere API key
    if (address) {
      try {
        console.log('📡 Trying Nominatim (OpenStreetMap)...');
        const params = new URLSearchParams({
          q: address,
          format: 'json',
          addressdetails: '1',
          limit: '5',
          'accept-language': language || 'en'
        });

        const nominatimUrl = `https://nominatim.openstreetmap.org/search?${params}`;
        const response = await fetch(nominatimUrl, {
          headers: {
            'User-Agent': 'JoltCab-CitySearch/1.0'
          }
        });

        if (!response.ok) {
          throw new Error(`Nominatim returned ${response.status}`);
        }

        const data = await response.json();
        console.log('📥 Nominatim results:', data.length);

        if (data.length > 0) {
          const results = data.map(result => {
            const addr = result.address || {};
            return {
              formatted_address: result.display_name,
              lat: parseFloat(result.lat),
              lng: parseFloat(result.lon),
              place_id: result.place_id,
              types: result.type ? [result.type] : ['locality'],
              components: {
                locality: addr.city || addr.town || addr.village,
                administrative_area_level_1: addr.state,
                administrative_area_level_2: addr.county,
                country: addr.country,
                postal_code: addr.postcode,
              }
            };
          });

          console.log('✅ Nominatim succeeded');
          return Response.json({
            success: true,
            result: results[0],
            alternatives: results.slice(1),
            result_count: results.length,
            source: 'nominatim'
          });
        }
      } catch (error) {
        console.log('⚠️ Nominatim failed:', error.message);
      }
    }

    // Si todo falla
    return Response.json({ 
      success: false,
      error: 'No results found. Please try a different search term.',
    }, { status: 404 });

  } catch (error) {
    console.error('❌ Geocoding error:', error);
    return Response.json({ 
      success: false,
      error: error.message || 'Geocoding failed' 
    }, { status: 500 });
  }
});