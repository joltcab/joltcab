import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * CALCULATE ADVANCED FARE - Cálculo avanzado de tarifa
 * Features:
 * - Traffic-aware pricing
 * - Zone-based pricing (airport, downtown, etc.)
 * - Time-based surcharge (surge hours)
 * - Multiple route options
 * - Promo code support
 * - AI Dynamic Pricing Integration ✨
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { 
      pickup, // { lat, lng }
      dropoff, // { lat, lng }
      service_type_id,
      city_id,
      scheduled_time, // timestamp o null para now
      promo_code,
      use_ai_pricing = true // NEW: Enable AI pricing
    } = await req.json();

    if (!pickup || !dropoff || !service_type_id || !city_id) {
      return Response.json({ error: 'Missing required parameters' }, { status: 400 });
    }

    console.log('💰 Calculate Advanced Fare - Input:', { pickup, dropoff, service_type_id, city_id, use_ai_pricing });

    // 1. Calcular ruta con tráfico
    const routeResponse = await base44.functions.invoke('calculateRoute', {
      origin: pickup,
      destination: dropoff,
      departure_time: scheduled_time || 'now',
      alternatives: true
    });

    if (!routeResponse.data.success) {
      return Response.json({ error: 'Failed to calculate route' }, { status: 500 });
    }

    const route = routeResponse.data.route;
    const distanceKm = route.distance_km;
    const durationMinutes = route.duration_in_traffic_minutes || route.duration_minutes;

    console.log('🗺️ Route calculated:', { distanceKm, durationMinutes });

    // 2. Detectar zonas para pickup y dropoff
    const pickupZoneResponse = await base44.functions.invoke('detectZone', {
      lat: pickup.lat,
      lng: pickup.lng,
      city_id
    });

    const dropoffZoneResponse = await base44.functions.invoke('detectZone', {
      lat: dropoff.lat,
      lng: dropoff.lng,
      city_id
    });

    const pickupZone = pickupZoneResponse.data.primary_zone;
    const dropoffZone = dropoffZoneResponse.data.primary_zone;

    // 3. Obtener configuración de precio
    const priceConfigs = await base44.asServiceRole.entities.PriceConfiguration.filter({
      service_type_id,
      city_id,
      business_status: true
    });

    if (priceConfigs.length === 0) {
      return Response.json({ error: 'No price configuration found' }, { status: 404 });
    }

    const config = priceConfigs[0];
    console.log('⚙️ Price config loaded:', config);

    // 4. Calcular precio base
    let fare = config.base_price || 6;

    // Distancia extra más allá de la base
    const extraDistance = Math.max(0, distanceKm - (config.distance_for_base_price || 0));
    fare += extraDistance * (config.price_per_unit_distance || 1.75);

    // Tiempo
    fare += durationMinutes * (config.price_per_unit_time || 0.25);

    console.log('💵 Base fare calculated:', fare);

    // 5. Zone-based pricing
    let zoneSurcharge = 0;

    // Si tiene zone pricing configurado y hay zonas
    if (config.is_zone && pickupZone && dropoffZone) {
      const zonePrices = await base44.asServiceRole.entities.ZonePrice.filter({
        price_configuration_id: config.id,
        from_zone_id: pickupZone.zone_id,
        to_zone_id: dropoffZone.zone_id
      });

      if (zonePrices[0]) {
        // Usar precio fijo de zona
        fare = zonePrices[0].amount;
        console.log('🗺️ Using zone-based price:', fare);
      }
    }

    // Airport surcharge
    if (pickupZoneResponse.data.surcharge > 0) {
      zoneSurcharge += pickupZoneResponse.data.surcharge;
    }
    if (dropoffZoneResponse.data.surcharge > 0) {
      zoneSurcharge += dropoffZoneResponse.data.surcharge;
    }

    fare += zoneSurcharge;

    // 6. Surge hours (time-based multiplier)
    let surgeMultiplier = 1.0;
    let surgeName = null;
    let surgeSource = 'none';

    if (config.is_surge_hours && config.surge_times) {
      const now = scheduled_time ? new Date(scheduled_time) : new Date();
      const dayOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][now.getDay()];
      const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

      for (const surge of config.surge_times) {
        if (surge.day === dayOfWeek && currentTime >= surge.start_time && currentTime <= surge.end_time) {
          surgeMultiplier = surge.multiplier;
          surgeName = `${surge.day} ${surge.start_time}-${surge.end_time}`;
          surgeSource = 'configured';
          console.log('📅 Configured surge applied:', surgeMultiplier);
          break;
        }
      }
    }

    // 🤖 7. AI DYNAMIC PRICING - Override surge if enabled
    if (false && use_ai_pricing && !scheduled_time) { // IA desactivada: la tarifa es estándar, sin surge por IA
      console.log('🤖 Calling AI Dynamic Pricing...');
      try {
        const aiPricingResponse = await base44.functions.invoke('aiDynamicPricing', {
          pickup_lat: pickup.lat,
          pickup_lng: pickup.lng,
          service_type_id,
          city_id,
          base_fare: fare
        });

        if (aiPricingResponse.data.success) {
          const aiSurge = aiPricingResponse.data.pricing.surge_multiplier;
          
          // Use AI surge if it's higher than configured surge
          if (aiSurge > surgeMultiplier) {
            surgeMultiplier = aiSurge;
            surgeName = 'AI Dynamic Pricing';
            surgeSource = 'ai';
            console.log('🤖 AI surge applied:', aiSurge);
            console.log('🧠 AI reasoning:', aiPricingResponse.data.ai_analysis.reasoning);
          }
        }
      } catch (aiError) {
        console.warn('⚠️ AI pricing failed, using configured surge:', aiError.message);
      }
    }

    // Aplicar surge multiplier
    if (surgeMultiplier > 1) {
      const surgeAmount = fare * (surgeMultiplier - 1);
      fare += surgeAmount;
      console.log(`📈 Surge applied (${surgeSource}):`, surgeMultiplier, 'New fare:', fare);
    }

    // 8. Aplicar tarifas adicionales
    fare += config.user_miscellaneous_fee || 0;

    // 9. Tax
    fare *= (1 + (config.tax || 0) / 100);

    // 10. Minimum fare
    if (fare < (config.min_fare || 0)) {
      fare = config.min_fare;
    }

    // 11. Promo code
    let discount = 0;
    let promoDetails = null;

    if (promo_code) {
      const promos = await base44.asServiceRole.entities.PromoCode.filter({
        code: promo_code.toUpperCase(),
        active: true
      });

      if (promos[0]) {
        const promo = promos[0];
        
        // Validar uso
        if (promo.used_count >= promo.max_uses) {
          // Código agotado
        } else if (fare < (promo.min_trip_amount || 0)) {
          // No cumple mínimo
        } else if (promo.valid_from && new Date(promo.valid_from) > new Date()) {
          // Aún no válido
        } else if (promo.valid_until && new Date(promo.valid_until) < new Date()) {
          // Expirado
        } else {
          // Calcular descuento
          if (promo.discount_type === 'percentage') {
            discount = fare * (promo.discount_value / 100);
            if (promo.max_discount && discount > promo.max_discount) {
              discount = promo.max_discount;
            }
          } else {
            discount = promo.discount_value;
          }

          fare -= discount;

          promoDetails = {
            code: promo.code,
            discount_type: promo.discount_type,
            discount_value: promo.discount_value,
            discount_applied: discount
          };
        }
      }
    }

    // 12. Calculate provider earnings
    const providerProfit = (config.provider_profit ?? 100) / 100;
    const providerEarning = fare * providerProfit;

    console.log('✅ Final fare calculated:', Number(fare.toFixed(2)));

    return Response.json({
      success: true,
      fare: {
        total: Number(fare.toFixed(2)),
        base_price: config.base_price,
        distance_charge: Number((extraDistance * (config.price_per_unit_distance || 1.75)).toFixed(2)),
        time_charge: Number((durationMinutes * (config.price_per_unit_time || 0.25)).toFixed(2)),
        zone_surcharge: zoneSurcharge,
        surge_multiplier: surgeMultiplier,
        surge_name: surgeName,
        surge_source: surgeSource, // 'none', 'configured', or 'ai'
        tax: Number(((fare / (1 + (config.tax || 0) / 100)) * ((config.tax || 0) / 100)).toFixed(2)),
        discount: discount,
        promo: promoDetails,
        provider_earning: Number(providerEarning.toFixed(2)),
        platform_commission: Number((fare - providerEarning).toFixed(2))
      },
      route: {
        distance_km: distanceKm,
        distance_text: route.distance_text,
        duration_minutes: durationMinutes,
        duration_text: route.duration_in_traffic_text || route.duration_text,
        polyline: route.polyline,
        traffic_conditions: routeResponse.data.traffic_conditions
      },
      zones: {
        pickup: pickupZone,
        dropoff: dropoffZone
      },
      ai_enabled: use_ai_pricing
    });

  } catch (error) {
    console.error('❌ Advanced fare calculation error:', error);
    return Response.json({ 
      error: error.message || 'Fare calculation failed' 
    }, { status: 500 });
  }
});