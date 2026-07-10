import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * DETECT ZONE - Detecta en qué zona (polígono) está una ubicación
 * Features:
 * - Point-in-polygon detection
 * - Airport detection con surcharge
 * - Zone-based pricing
 * - City/country detection
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { lat, lng, city_id } = await req.json();

    if (!lat || !lng) {
      return Response.json({ error: 'Latitude and longitude required' }, { status: 400 });
    }

    // Obtener todas las zonas activas
    let zones;
    if (city_id) {
      zones = await base44.entities.Zone.filter({
        city_id: city_id,
        business_status: true
      });
    } else {
      zones = await base44.entities.Zone.filter({
        business_status: true
      });
    }

    // Detectar en qué zona está el punto
    const matchedZones = [];

    for (const zone of zones) {
      if (!zone.coordinates || zone.coordinates.length < 3) continue;

      const isInside = pointInPolygon({ lat, lng }, zone.coordinates);

      if (isInside) {
        matchedZones.push({
          zone_id: zone.id,
          zone_name: zone.name,
          city_id: zone.city_id,
          color: zone.color,
          is_airport: zone.is_airport
        });
      }
    }

    // Si está en múltiples zonas, priorizar aeropuerto
    let primaryZone = null;
    if (matchedZones.length > 0) {
      primaryZone = matchedZones.find(z => z.is_airport) || matchedZones[0];
    }

    // Determinar surcharge
    let surcharge = 0;
    let surcharge_reason = null;

    if (primaryZone?.is_airport) {
      surcharge = 5.00; // $5 airport fee
      surcharge_reason = 'Airport pickup/dropoff fee';
    }

    return Response.json({
      success: true,
      in_zone: matchedZones.length > 0,
      primary_zone: primaryZone,
      all_matched_zones: matchedZones,
      surcharge: surcharge,
      surcharge_reason: surcharge_reason
    });

  } catch (error) {
    console.error('Zone detection error:', error);
    return Response.json({ 
      error: error.message || 'Zone detection failed' 
    }, { status: 500 });
  }
});

// Point-in-polygon algorithm (Ray casting)
function pointInPolygon(point, polygon) {
  const x = point.lng;
  const y = point.lat;
  
  let inside = false;
  
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i].lng;
    const yi = polygon[i].lat;
    const xj = polygon[j].lng;
    const yj = polygon[j].lat;
    
    const intersect = ((yi > y) !== (yj > y)) &&
                      (x < (xj - xi) * (y - yi) / (yj - yi) + xi);
    
    if (intersect) inside = !inside;
  }
  
  return inside;
}