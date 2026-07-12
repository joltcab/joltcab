import { createClientFromRequest } from 'npm:@base44/sdk@0.8.38';

/**
 * VERIFY DRIVER ADDRESS - Geocodifica la dirección del conductor
 * y determina el estado/condado donde está autorizado para recoger pasajeros.
 * Un conductor solo puede recoger en su estado registrado.
 * Puede llevar (dropoff) a cualquier destino.
 */

async function reverseGeocode(lat, lng, base44) {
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
        return {
          formatted_address: data.results[0].formatted_address,
          state: components.administrative_area_level_1,
          county: components.administrative_area_level_2,
          city: components.locality,
          country: components.country,
          postal_code: components.postal_code,
          lat: lat,
          lng: lng,
          source: 'google'
        };
      }
    } catch (e) {
      console.log('⚠️ Google reverse geocode failed:', e.message);
    }
  }

  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&addressdetails=1&accept-language=en`,
      { headers: { 'User-Agent': 'JoltCab-AddressVerify/1.0' } }
    );
    const data = await response.json();
    const addr = data.address || {};
    return {
      formatted_address: data.display_name,
      state: addr.state,
      county: addr.county,
      city: addr.city || addr.town || addr.village,
      country: addr.country,
      postal_code: addr.postcode,
      lat: lat,
      lng: lng,
      source: 'nominatim'
    };
  } catch (e) {
    console.log('⚠️ Nominatim reverse geocode failed:', e.message);
  }

  return null;
}

async function forwardGeocode(address, base44) {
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
      const params = new URLSearchParams({
        address: address,
        key: GOOGLE_MAPS_API_KEY,
        language: 'en'
      });
      const response = await fetch(`https://maps.googleapis.com/maps/api/geocode/json?${params}`);
      const data = await response.json();
      if (data.status === 'OK' && data.results.length > 0) {
        const result = data.results[0];
        const components = {};
        result.address_components.forEach(c => {
          components[c.types[0]] = c.long_name;
        });
        return {
          formatted_address: result.formatted_address,
          state: components.administrative_area_level_1,
          county: components.administrative_area_level_2,
          city: components.locality,
          country: components.country,
          postal_code: components.postal_code,
          lat: result.geometry.location.lat,
          lng: result.geometry.location.lng,
          source: 'google'
        };
      }
    } catch (e) {
      console.log('⚠️ Google forward geocode failed:', e.message);
    }
  }

  try {
    const params = new URLSearchParams({
      q: address,
      format: 'json',
      addressdetails: '1',
      limit: '1',
      'accept-language': 'en'
    });
    const response = await fetch(`https://nominatim.openstreetmap.org/search?${params}`, {
      headers: { 'User-Agent': 'JoltCab-AddressVerify/1.0' }
    });
    const data = await response.json();
    if (data.length > 0) {
      const result = data[0];
      const addr = result.address || {};
      return {
        formatted_address: result.display_name,
        state: addr.state,
        county: addr.county,
        city: addr.city || addr.town || addr.village,
        country: addr.country,
        postal_code: addr.postcode,
        lat: parseFloat(result.lat),
        lng: parseFloat(result.lon),
        source: 'nominatim'
      };
    }
  } catch (e) {
    console.log('⚠️ Nominatim forward geocode failed:', e.message);
  }

  return null;
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { address, lat, lng, driver_email } = await req.json();
    const targetEmail = driver_email || user.email;

    if (targetEmail !== user.email && user.role !== 'admin') {
      return Response.json({ error: 'Cannot verify address for another driver' }, { status: 403 });
    }

    let geocodeResult = null;

    if (lat && lng) {
      geocodeResult = await reverseGeocode(lat, lng, base44);
    } else if (address) {
      geocodeResult = await forwardGeocode(address, base44);
    } else {
      return Response.json({ error: 'Either address or lat/lng coordinates required' }, { status: 400 });
    }

    if (!geocodeResult) {
      return Response.json({
        error: 'No se pudo geocodificar la dirección. Proporciona una dirección válida.'
      }, { status: 400 });
    }

    if (!geocodeResult.state) {
      return Response.json({
        error: 'No se pudo determinar el estado desde la dirección. Proporciona una dirección más específica.'
      }, { status: 400 });
    }

    const drivers = await base44.asServiceRole.entities.DriverProfile.filter({ user_email: targetEmail });
    if (!drivers[0]) {
      return Response.json({ error: 'Driver profile not found' }, { status: 404 });
    }

    const driver = drivers[0];
    await base44.asServiceRole.entities.DriverProfile.update(driver.id, {
      registered_address: geocodeResult.formatted_address,
      registered_state: geocodeResult.state,
      registered_county: geocodeResult.county,
      registered_city: geocodeResult.city,
      registered_country: geocodeResult.country,
      registered_lat: geocodeResult.lat,
      registered_lng: geocodeResult.lng,
      address_verified: true,
      address_verified_date: new Date().toISOString()
    });

    return Response.json({
      success: true,
      verified_address: {
        formatted_address: geocodeResult.formatted_address,
        state: geocodeResult.state,
        county: geocodeResult.county,
        city: geocodeResult.city,
        country: geocodeResult.country,
        lat: geocodeResult.lat,
        lng: geocodeResult.lng
      },
      message: `Dirección verificada. Conductor autorizado para recoger en: ${geocodeResult.state}.`
    });

  } catch (error) {
    console.error('Verify driver address error:', error);
    return Response.json({ error: error.message || 'Failed to verify address' }, { status: 500 });
  }
});