/**
 * MOTOR DE TARIFAS POR CARRIER (compartido)
 * Una sola fuente de verdad para cotizar y recalcular un servicio.
 *  - taxi: tarifa oficial de la Ciudad de Atlanta (techo legal, sin surge)
 *  - limosina: tarjeta propia del carrier
 * JoltCab nunca agrega comisión: solo se descuentan costos reales de terceros.
 */

export const FARE_DEFAULTS = {
  base_fare: 3.5,
  included_distance_miles: 0.125,
  per_additional_eighth: 0.3,
  waiting_per_hour: 24,
  extra_passenger_fee: 2,
  airport_initial_charge: 1.5,
};

export const round2 = (n: number) => Math.round(n * 100) / 100;

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function matchesWindow(mult: any, at: Date): boolean {
  if (mult.day && mult.day !== DAYS[at.getDay()]) return false;
  const hhmm = at.toTimeString().slice(0, 5);
  if (mult.start_time && mult.end_time) return hhmm >= mult.start_time && hhmm <= mult.end_time;
  return true;
}

export function computeCarrierFare(input: {
  carrier: any;
  card: any;
  official?: any;
  distance_miles?: number;
  duration_minutes?: number;
  airport_pickup?: boolean;
  extra_passengers?: number;
  stops?: number;
  waiting_minutes?: number;
  flat_zone?: string | null;
  at?: string | null;
}) {
  const { carrier, card } = input;
  const off = { ...FARE_DEFAULTS, ...(input.official || {}) };

  const miles = Math.max(0, Number(input.distance_miles) || 0);
  const minutes = Math.max(0, Number(input.duration_minutes) || 0);
  const pax = Math.max(0, Number(input.extra_passengers) || 0);
  const stopCount = Math.max(0, Number(input.stops) || 0);
  const waitMin = Math.max(0, Number(input.waiting_minutes) || 0);
  const when = input.at ? new Date(input.at) : new Date();

  const isTaxi = carrier?.carrier_type === "taxi" || card?.card_type === "taxi_official";

  const breakdown: { label: string; amount: number }[] = [];
  let total = 0;
  let extraPassengerTotal = 0;
  let airportCharge = 0;

  const flats = isTaxi ? input.official?.flat_rates || card?.flat_rates || [] : card?.flat_rates || [];
  const flat = input.flat_zone ? flats.find((f: any) => f.zone_name === input.flat_zone) : null;

  if (flat) {
    breakdown.push({ label: `${flat.zone_name} (flat rate)`, amount: round2(flat.amount) });
    total = Number(flat.amount);
  } else if (isTaxi) {
    const base = Number(off.base_fare);
    const included = Number(off.included_distance_miles);
    const perEighth = Number(off.per_additional_eighth);
    const extraMiles = Math.max(0, miles - included);
    const eighths = Math.ceil(extraMiles / 0.125);
    const distanceCharge = eighths * perEighth;

    breakdown.push({ label: "Base fare (first 1/8 mile)", amount: round2(base) });
    if (distanceCharge > 0) {
      breakdown.push({ label: `Distance (${eighths} x 1/8 mile)`, amount: round2(distanceCharge) });
    }
    total = base + distanceCharge;

    if (waitMin > 0) {
      const wait = (Number(off.waiting_per_hour) / 60) * waitMin;
      breakdown.push({ label: `Waiting (${waitMin} min)`, amount: round2(wait) });
      total += wait;
    }
  } else {
    const base = Number(card?.base_fare || 0);
    const perMile = Number(card?.per_mile || 0);
    const perMinute = Number(card?.per_minute || 0);
    const distanceCharge = miles * perMile;
    const timeCharge = minutes * perMinute;

    breakdown.push({ label: "Base fare", amount: round2(base) });
    if (distanceCharge > 0) breakdown.push({ label: `Distance (${round2(miles)} mi)`, amount: round2(distanceCharge) });
    if (timeCharge > 0) breakdown.push({ label: `Time (${minutes} min)`, amount: round2(timeCharge) });
    total = base + distanceCharge + timeCharge;

    if (waitMin > 0) {
      const wait = (Number(card?.waiting_per_hour || 0) / 60) * waitMin;
      breakdown.push({ label: `Waiting (${waitMin} min)`, amount: round2(wait) });
      total += wait;
    }
    if (stopCount > 0) {
      const stopCharge = stopCount * Number(card?.stop_fee || 0);
      breakdown.push({ label: `Stops (${stopCount})`, amount: round2(stopCharge) });
      total += stopCharge;
    }
  }

  // Pasajeros adicionales (aplica también a tarifas planas)
  if (pax > 0) {
    const perPax = isTaxi ? Number(off.extra_passenger_fee) : Number(card?.extra_passenger_fee || 0);
    extraPassengerTotal = pax * perPax;
    breakdown.push({ label: `Extra passengers (${pax})`, amount: round2(extraPassengerTotal) });
    total += extraPassengerTotal;
  }

  if (input.airport_pickup) {
    airportCharge = isTaxi ? Number(off.airport_initial_charge) : Number(card?.airport_initial_charge || 0);
    if (airportCharge > 0) {
      breakdown.push({ label: "Airport initial charge", amount: round2(airportCharge) });
      total += airportCharge;
    }
  }

  if (!flat && !isTaxi) {
    const multipliers = (card?.demand_multipliers || []).filter((m: any) => matchesWindow(m, when));
    if (multipliers.length) {
      const best = multipliers.reduce((a: any, b: any) =>
        Number(b.multiplier) > Number(a.multiplier) ? b : a
      );
      const mult = Number(best.multiplier) || 1;
      if (mult > 1) {
        const surcharge = total * (mult - 1);
        breakdown.push({ label: `Carrier demand factor (${mult}x)`, amount: round2(surcharge) });
        total += surcharge;
      }
    }

    const minFare = Number(card?.minimum_fare || 0);
    if (minFare > 0 && total < minFare) {
      breakdown.push({ label: "Minimum fare adjustment", amount: round2(minFare - total) });
      total = minFare;
    }
  }

  return {
    total: round2(total),
    breakdown,
    is_taxi: isTaxi,
    card_locked: Boolean(card?.locked),
    extra_passenger_total: round2(extraPassengerTotal),
    airport_charge: round2(airportCharge),
    distance_miles: round2(miles),
  };
}

/**
 * REPARTO DEL PAGO (Bloque 5)
 * 0% de comisión para JoltCab. El carrier recibe la tarifa menos el costo real
 * de procesamiento de Stripe cuando el viaje se cobra con tarjeta o billetera.
 */
export function computeSettlement(total: number, payment_method?: string) {
  const amount = round2(Number(total) || 0);
  const isCard = payment_method === "card" || payment_method === "wallet";
  const stripeFee = isCard ? round2(amount * 0.029 + 0.3) : 0;
  return {
    gross: amount,
    stripe_processing_fee: stripeFee,
    platform_commission: 0,
    carrier_payout: round2(amount - stripeFee),
  };
}