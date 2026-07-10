/**
 * Google Maps Configuration
 * Geocoding, Routes, Distance Matrix
 */

const GOOGLE_MAPS_API_KEY = Deno.env.get('GOOGLE_MAPS_API_KEY');
const GOOGLE_MAPS_ROAD_API_KEY = Deno.env.get('GOOGLE_MAPS_ROAD_API_KEY') || GOOGLE_MAPS_API_KEY;

if (!GOOGLE_MAPS_API_KEY) {
  console.warn('⚠️  Google Maps API key not configured');
  console.warn('   Set GOOGLE_MAPS_API_KEY in environment variables');
}

/**
 * Geocode address to coordinates
 */
export async function geocodeAddress(address) {
  if (!GOOGLE_MAPS_API_KEY) {
    throw new Error('Google Maps API key not configured');
  }

  const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(address)}&key=${GOOGLE_MAPS_API_KEY}`;
  
  const response = await fetch(url);
  const data = await response.json();
  
  if (data.status !== 'OK') {
    throw new Error(`Geocoding failed: ${data.status}`);
  }
  
  const location = data.results[0].geometry.location;
  
  return {
    latitude: location.lat,
    longitude: location.lng,
    formatted_address: data.results[0].formatted_address
  };
}

/**
 * Reverse geocode coordinates to address
 */
export async function reverseGeocode(lat, lng) {
  if (!GOOGLE_MAPS_API_KEY) {
    throw new Error('Google Maps API key not configured');
  }

  const url = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${GOOGLE_MAPS_API_KEY}`;
  
  const response = await fetch(url);
  const data = await response.json();
  
  if (data.status !== 'OK') {
    throw new Error(`Reverse geocoding failed: ${data.status}`);
  }
  
  return {
    formatted_address: data.results[0].formatted_address,
    components: data.results[0].address_components
  };
}

/**
 * Calculate route between two points
 */
export async function calculateRoute(origin, destination, waypoints = []) {
  if (!GOOGLE_MAPS_API_KEY) {
    throw new Error('Google Maps API key not configured');
  }

  let url = `https://maps.googleapis.com/maps/api/directions/json?origin=${origin}&destination=${destination}&key=${GOOGLE_MAPS_API_KEY}`;
  
  if (waypoints.length > 0) {
    const waypointsStr = waypoints.join('|');
    url += `&waypoints=${waypointsStr}`;
  }
  
  const response = await fetch(url);
  const data = await response.json();
  
  if (data.status !== 'OK') {
    throw new Error(`Route calculation failed: ${data.status}`);
  }
  
  const route = data.routes[0];
  const leg = route.legs[0];
  
  return {
    distance: leg.distance.value / 1000, // Convert to km
    duration: leg.duration.value / 60, // Convert to minutes
    polyline: route.overview_polyline.points,
    start_address: leg.start_address,
    end_address: leg.end_address
  };
}

/**
 * Calculate distance matrix
 */
export async function calculateDistanceMatrix(origins, destinations) {
  if (!GOOGLE_MAPS_API_KEY) {
    throw new Error('Google Maps API key not configured');
  }

  const originsStr = origins.join('|');
  const destinationsStr = destinations.join('|');
  
  const url = `https://maps.googleapis.com/maps/api/distancematrix/json?origins=${originsStr}&destinations=${destinationsStr}&key=${GOOGLE_MAPS_API_KEY}`;
  
  const response = await fetch(url);
  const data = await response.json();
  
  if (data.status !== 'OK') {
    throw new Error(`Distance matrix failed: ${data.status}`);
  }
  
  return data.rows.map((row, i) => ({
    origin: origins[i],
    destinations: row.elements.map((element, j) => ({
      destination: destinations[j],
      distance: element.distance?.value / 1000 || null,
      duration: element.duration?.value / 60 || null,
      status: element.status
    }))
  }));
}

/**
 * Snap to roads (for path tracking)
 */
export async function snapToRoads(path) {
  if (!GOOGLE_MAPS_ROAD_API_KEY) {
    throw new Error('Google Maps Road API key not configured');
  }

  const pathStr = path.map(p => `${p.lat},${p.lng}`).join('|');
  const url = `https://roads.googleapis.com/v1/snapToRoads?path=${pathStr}&interpolate=true&key=${GOOGLE_MAPS_ROAD_API_KEY}`;
  
  const response = await fetch(url);
  const data = await response.json();
  
  if (!data.snappedPoints) {
    throw new Error('Snap to roads failed');
  }
  
  return data.snappedPoints.map(point => ({
    lat: point.location.latitude,
    lng: point.location.longitude,
    placeId: point.placeId
  }));
}

export default {
  geocodeAddress,
  reverseGeocode,
  calculateRoute,
  calculateDistanceMatrix,
  snapToRoads
};