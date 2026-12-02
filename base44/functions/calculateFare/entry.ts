import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * CALCULATE FARE - Calcula tarifa completa considerando:
 * - Precio base
 * - Distancia
 * - Tiempo
 * - Surge pricing (horas pico)
 * - Zona pricing
 * - Waiting time
 * - Cancellation fee
 * - Taxes
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { 
      service_type_id, 
      city_id, 
      distance_km, 
      duration_minutes, 
      pickup_zone_id,
      dropoff_zone_id,
      scheduled_time, // Para surge pricing
      waiting_time_minutes = 0,
      promo_code = null,
      extra_passengers = 0,
      is_airport_pickup = false
    } = await req.json();

    // 1. Obtener configuración de precios
    const priceConfigs = await base44.asServiceRole.entities.PriceConfiguration.filter({
      service_type_id,
      city_id,
      business_status: true
    });

    if (!priceConfigs[0]) {
      return Response.json({ 
        error: 'No price configuration found for this service and city' 
      }, { status: 404 });
    }

    const config = priceConfigs[0];

    // 2. Calcular precio base
    let total = config.base_price || 0;
    let breakdown = {
      base_price: config.base_price || 0,
      distance_charge: 0,
      time_charge: 0,
      waiting_charge: 0,
      surge_multiplier: 1,
      zone_pricing: 0,
      airport_surcharge: 0,
      extra_passenger_fee: 0,
      insurance_fee: 0,
      subtotal: 0,
      tax: 0,
      miscellaneous_fee: 0,
      discount: 0,
      total: 0
    };

    // 3. Calcular cargo por distancia
    const distanceUnits = config.distance_unit === 'miles' ? (Number(distance_km) || 0) / 1.609344 : (Number(distance_km) || 0);
    const extraDistance = Math.max(0, distanceUnits - (config.distance_for_base_price || 0));
    breakdown.distance_charge = extraDistance * (config.price_per_unit_distance || 0);
    total += breakdown.distance_charge;

    // 4. Calcular cargo por tiempo
    breakdown.time_charge = duration_minutes * (config.price_per_unit_time || 0);
    total += breakdown.time_charge;

    // 5. Calcular waiting time
    const extraWaitingTime = Math.max(0, waiting_time_minutes - (config.waiting_time_start_after_minute || 0));
    breakdown.waiting_charge = extraWaitingTime * (config.price_for_waiting_time || 0);
    total += breakdown.waiting_charge;

    // 6. Verificar Zone Pricing (precio fijo entre zonas)
    if (pickup_zone_id && dropoff_zone_id) {
      const zonePrices = await base44.asServiceRole.entities.ZonePrice.filter({
        from_zone_id: pickup_zone_id,
        to_zone_id: dropoff_zone_id
      });

      if (zonePrices[0]) {
        // Usar precio de zona fijo
        total = zonePrices[0].amount;
        breakdown.zone_pricing = zonePrices[0].amount;
        breakdown.distance_charge = 0;
        breakdown.time_charge = 0;
      }
    }

    // 7. Calcular Surge Pricing (horas pico)
    if (config.is_surge_hours && config.surge_times) {
      const checkTime = scheduled_time ? new Date(scheduled_time) : new Date();
      const dayName = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][checkTime.getDay()];
      const currentHour = checkTime.getHours();
      const currentMinute = checkTime.getMinutes();
      const currentTimeInMinutes = currentHour * 60 + currentMinute;

      for (const surge of config.surge_times) {
        if (surge.day === dayName) {
          const [startHour, startMin] = surge.start_time.split(':').map(Number);
          const [endHour, endMin] = surge.end_time.split(':').map(Number);
          const startTimeInMinutes = startHour * 60 + startMin;
          const endTimeInMinutes = endHour * 60 + endMin;

          if (currentTimeInMinutes >= startTimeInMinutes && currentTimeInMinutes <= endTimeInMinutes) {
            breakdown.surge_multiplier = surge.multiplier || 1;
            break;
          }
        }
      }
    }

    // Aplicar surge multiplier
    if (breakdown.surge_multiplier > 1) {
      const surgeAmount = total * (breakdown.surge_multiplier - 1);
      total += surgeAmount;
    }

    // Recargos oficiales: pasajero adicional y recogida en aeropuerto
    breakdown.extra_passenger_fee = Math.max(0, Number(extra_passengers) || 0) * (config.extra_passenger_fee || 0);
    breakdown.airport_surcharge = is_airport_pickup ? (config.airport_surcharge || 0) : 0;
    total += breakdown.extra_passenger_fee + breakdown.airport_surcharge;

    breakdown.subtotal = total;

    // 8. Aplicar User Tax y Miscellaneous Fee
    breakdown.miscellaneous_fee = config.user_miscellaneous_fee || 0;
    breakdown.tax = (total * (config.user_tax || 0)) / 100;
    total += breakdown.miscellaneous_fee + breakdown.tax;

    // 9. Aplicar código promocional
    if (promo_code) {
      const promoCodes = await base44.entities.PromoCode.filter({
        code: promo_code.toUpperCase(),
        active: true
      });

      if (promoCodes[0]) {
        const promo = promoCodes[0];
        const now = new Date();
        const validFrom = new Date(promo.valid_from);
        const validUntil = new Date(promo.valid_until);

        // Verificar validez
        if (now >= validFrom && now <= validUntil) {
          // Verificar uso máximo
          if (promo.used_count < promo.max_uses) {
            // Verificar monto mínimo
            if (total >= (promo.min_trip_amount || 0)) {
              if (promo.discount_type === 'percentage') {
                breakdown.discount = (total * promo.discount_value) / 100;
                if (promo.max_discount) {
                  breakdown.discount = Math.min(breakdown.discount, promo.max_discount);
                }
              } else {
                breakdown.discount = promo.discount_value;
              }
              total -= breakdown.discount;
            }
          }
        }
      }
    }

    // 10. Aplicar tarifa mínima
    if (total < (config.min_fare || 0)) {
      total = config.min_fare;
    }

    breakdown.total = Math.round(total * 100) / 100;

    // 11. Calcular ganancias del conductor
    const providerProfit = (config.provider_profit ?? 100) / 100;
    const insuranceFee = config.insurance_fee || 0;
    breakdown.insurance_fee = insuranceFee;
    const driverEarnings = Math.max(0, breakdown.total * providerProfit - insuranceFee);
    const platformFee = Math.max(0, breakdown.total - driverEarnings - insuranceFee);

    return Response.json({
      success: true,
      fare: {
        ...breakdown,
        driver_earnings: Math.round(driverEarnings * 100) / 100,
        platform_fee: Math.round(platformFee * 100) / 100,
        currency: 'USD',
        provider_profit_percentage: config.provider_profit
      },
      config_used: {
        service_type_id,
        city_id,
        is_surge_hours: config.is_surge_hours,
        is_zone_pricing: !!breakdown.zone_pricing
      }
    });

  } catch (error) {
    console.error('Calculate fare error:', error);
    return Response.json({ 
      error: error.message || 'Failed to calculate fare' 
    }, { status: 500 });
  }
});