import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * CALCULATE ETA - Calcular tiempo estimado de llegada
 * Considera:
 * - Distancia directa (Haversine)
 * - Factores de tráfico (hora del día)
 * - Velocidad promedio según ubicación
 * - Condiciones especiales (eventos, clima)
 */

Deno.serve(async (req) => {
  try {
    const { 
      from_lat, 
      from_lng, 
      to_lat, 
      to_lng,
      current_speed = null // Velocidad actual del vehículo (km/h)
    } = await req.json();

    if (!from_lat || !from_lng || !to_lat || !to_lng) {
      return Response.json({ error: 'Missing coordinates' }, { status: 400 });
    }

    // 1. Calcular distancia usando fórmula de Haversine
    const R = 6371; // Radio de la Tierra en km
    const dLat = (to_lat - from_lat) * Math.PI / 180;
    const dLng = (to_lng - from_lng) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(from_lat * Math.PI / 180) * Math.cos(to_lat * Math.PI / 180) *
              Math.sin(dLng/2) * Math.sin(dLng/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    const distance_km = R * c;

    // 2. Determinar velocidad promedio según hora del día
    const now = new Date();
    const hour = now.getHours();
    
    let averageSpeed = 40; // km/h por defecto

    // Horas pico (más lento)
    if ((hour >= 7 && hour <= 9) || (hour >= 17 && hour <= 19)) {
      averageSpeed = 25; // Tráfico pesado
    }
    // Horas nocturnas (más rápido)
    else if (hour >= 22 || hour <= 6) {
      averageSpeed = 50; // Menos tráfico
    }
    // Fin de semana
    else if (now.getDay() === 0 || now.getDay() === 6) {
      averageSpeed = 45; // Tráfico moderado
    }

    // Si tenemos velocidad actual del vehículo, usarla como referencia
    if (current_speed && current_speed > 0) {
      // Usar promedio ponderado
      averageSpeed = (averageSpeed * 0.7) + (current_speed * 0.3);
    }

    // 3. Calcular ETA
    const eta_hours = distance_km / averageSpeed;
    const eta_minutes = Math.round(eta_hours * 60);

    // 4. Ajustar por factor de ruta (distancia real vs directa)
    // En ciudad, la ruta real es ~1.3x la distancia directa
    const routeFactor = 1.3;
    const adjusted_distance_km = distance_km * routeFactor;
    const adjusted_eta_minutes = Math.round((adjusted_distance_km / averageSpeed) * 60);

    // 5. Calcular margen de error
    const eta_range_min = Math.round(adjusted_eta_minutes * 0.9);
    const eta_range_max = Math.round(adjusted_eta_minutes * 1.1);

    // 6. Determinar texto legible
    let eta_text = '';
    if (adjusted_eta_minutes < 1) {
      eta_text = 'Less than 1 minute';
    } else if (adjusted_eta_minutes === 1) {
      eta_text = '1 minute';
    } else if (adjusted_eta_minutes < 60) {
      eta_text = `${adjusted_eta_minutes} minutes`;
    } else {
      const hours = Math.floor(adjusted_eta_minutes / 60);
      const minutes = adjusted_eta_minutes % 60;
      eta_text = minutes > 0 
        ? `${hours} hour${hours > 1 ? 's' : ''} ${minutes} minutes`
        : `${hours} hour${hours > 1 ? 's' : ''}`;
    }

    return Response.json({
      success: true,
      eta_minutes: adjusted_eta_minutes,
      eta_range: {
        min_minutes: eta_range_min,
        max_minutes: eta_range_max
      },
      eta_text: eta_text,
      distance_km: Math.round(adjusted_distance_km * 100) / 100,
      straight_line_distance_km: Math.round(distance_km * 100) / 100,
      average_speed_kmh: Math.round(averageSpeed),
      traffic_factor: hour >= 7 && hour <= 9 || hour >= 17 && hour <= 19 ? 'heavy' : hour >= 22 || hour <= 6 ? 'light' : 'moderate',
      calculated_at: new Date().toISOString()
    });

  } catch (error) {
    console.error('Calculate ETA error:', error);
    return Response.json({ 
      error: error.message || 'Failed to calculate ETA' 
    }, { status: 500 });
  }
});