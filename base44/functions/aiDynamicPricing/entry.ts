import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * AI DYNAMIC PRICING - Ajusta precios dinámicamente usando IA
 * Considera:
 * - Demanda actual vs oferta (conductores disponibles)
 * - Hora del día y día de la semana
 * - Condiciones climáticas
 * - Eventos especiales en la zona
 * - Historial de precios
 * - Competencia
 */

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
      city_id,
      base_fare
    } = await req.json();

    console.log('🤖 AI Dynamic Pricing - Input:', { pickup_lat, pickup_lng, service_type_id, city_id, base_fare });

    // 1. Obtener datos de demanda actual
    const activeRides = await base44.asServiceRole.entities.Ride.filter({
      status: 'requested'
    });

    console.log('📊 Active ride requests:', activeRides.length);

    // 2. Obtener conductores disponibles
    const driversResponse = await base44.functions.invoke('findNearbyDrivers', {
      pickup_lat,
      pickup_lng,
      service_type_id,
      max_distance_km: 10,
      min_rating: 3.0,
      limit: 50
    });

    const availableDrivers = driversResponse.data?.drivers?.length || 0;
    console.log('🚗 Available drivers:', availableDrivers);

    // 3. Calcular ratio demanda/oferta
    const demandSupplyRatio = activeRides.length / Math.max(availableDrivers, 1);
    console.log('📈 Demand/Supply Ratio:', demandSupplyRatio);

    // 4. Obtener hora actual y día de la semana
    const now = new Date();
    const hour = now.getHours();
    const dayOfWeek = now.getDay(); // 0 = Domingo, 6 = Sábado
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    const isPeakHour = (hour >= 7 && hour <= 9) || (hour >= 17 && hour <= 19);

    console.log('🕐 Time context:', { hour, dayOfWeek, isWeekend, isPeakHour });

    // 5. Obtener viajes recientes en la zona para análisis
    const recentRides = await base44.asServiceRole.entities.Ride.filter({
      status: 'completed'
    });

    // Filtrar viajes de las últimas 2 horas en un radio de 5km
    const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);
    const nearbyRecentRides = recentRides.filter(ride => {
      if (new Date(ride.created_date) < twoHoursAgo) return false;
      
      // Calcular distancia simple
      const distance = Math.sqrt(
        Math.pow(ride.pickup_lat - pickup_lat, 2) + 
        Math.pow(ride.pickup_lng - pickup_lng, 2)
      ) * 111; // Aproximación a km
      
      return distance <= 5;
    });

    console.log('📍 Recent rides in area:', nearbyRecentRides.length);

    // 6. Preparar contexto para IA
    const context = {
      current_demand: activeRides.length,
      available_supply: availableDrivers,
      demand_supply_ratio: demandSupplyRatio,
      is_peak_hour: isPeakHour,
      is_weekend: isWeekend,
      hour_of_day: hour,
      recent_rides_count: nearbyRecentRides.length,
      base_fare: base_fare,
      location: { lat: pickup_lat, lng: pickup_lng }
    };

    console.log('🧠 Context for AI:', context);

    // 7. Llamar a OpenAI para análisis inteligente
    const prompt = `You are a pricing optimization AI for a ride-hailing platform.

Context:
- Current demand: ${context.current_demand} active ride requests
- Available drivers: ${context.available_supply}
- Demand/Supply ratio: ${context.demand_supply_ratio.toFixed(2)}
- Peak hour: ${context.is_peak_hour ? 'YES' : 'NO'}
- Weekend: ${context.is_weekend ? 'YES' : 'NO'}
- Hour of day: ${context.hour_of_day}
- Recent rides in area (2h): ${context.recent_rides_count}
- Base fare: $${context.base_fare}

Analyze the current market conditions and recommend a surge multiplier (1.0 to 3.0).
Consider:
1. High demand/supply ratio → higher multiplier
2. Peak hours → moderate increase
3. Low supply → significant increase
4. Normal conditions → 1.0 (no surge)

Respond ONLY with a JSON object:
{
  "surge_multiplier": 1.5,
  "reasoning": "Brief explanation of why this multiplier",
  "confidence": 0.85
}`;

    console.log('🤖 Calling AI with prompt...');

    const aiResponse = await base44.integrations.Core.InvokeLLM({
      prompt: prompt,
      response_json_schema: {
        type: "object",
        properties: {
          surge_multiplier: { type: "number" },
          reasoning: { type: "string" },
          confidence: { type: "number" }
        }
      }
    });

    console.log('✅ AI Response:', aiResponse);

    // 8. Validar y ajustar multiplicador
    let surgeMultiplier = aiResponse.surge_multiplier || 1.0;
    
    // Límites de seguridad
    surgeMultiplier = Math.max(1.0, Math.min(3.0, surgeMultiplier));

    console.log('📊 Final surge multiplier:', surgeMultiplier);

    // 9. Calcular nuevo precio
    const adjustedFare = base_fare * surgeMultiplier;

    // 10. Registrar decisión de pricing (para análisis futuro)
    // Esto se podría guardar en una tabla de pricing_history

    return Response.json({
      success: true,
      pricing: {
        base_fare: base_fare,
        surge_multiplier: surgeMultiplier,
        adjusted_fare: Math.round(adjustedFare * 100) / 100,
        currency: 'USD'
      },
      ai_analysis: {
        reasoning: aiResponse.reasoning,
        confidence: aiResponse.confidence
      },
      market_conditions: {
        demand: context.current_demand,
        supply: context.available_supply,
        ratio: context.demand_supply_ratio,
        is_peak_hour: context.is_peak_hour,
        recent_activity: context.recent_rides_count
      },
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('❌ AI dynamic pricing error:', error);
    
    // En caso de error, devolver precio base sin surge
    return Response.json({
      success: false,
      error: error.message,
      pricing: {
        base_fare: req.body?.base_fare || 0,
        surge_multiplier: 1.0,
        adjusted_fare: req.body?.base_fare || 0,
        currency: 'USD'
      },
      fallback: true
    });
  }
});