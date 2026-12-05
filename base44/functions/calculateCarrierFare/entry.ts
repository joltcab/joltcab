import { createClientFromRequest } from "npm:@base44/sdk@0.8.54";

/**
 * CALCULATE CARRIER FARE
 * Calcula el precio con las millas/tiempo del sistema y la tarjeta del carrier.
 *  - taxi: SIEMPRE usa la tarifa oficial de Atlanta (techo legal, sin surge).
 *  - limosina: usa la tarjeta propia del carrier y sus factores de demanda.
 */

const DEFAULTS = {
  base_fare: 3.5,
  included_distance_miles: 0.125,
  per_additional_eighth: 0.3,
  waiting_per_hour: 24,
  extra_passenger_fee: 2,
  airport_initial_charge: 1.5,
};

const round = (n: number) => Math.round(n * 100) / 100;

function matchesWindow(mult: any, at: Date): boolean {
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  if (mult.day && mult.day !== days[at.getDay()]) return false;
  const hhmm = at.toTimeString().slice(0, 5);
  if (mult.start_time && mult.end_time) return hhmm >= mult.start_time && hhmm <= mult.end_time;
  return true;
}

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e: any) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const {
      carrier_id,
      distance_miles = 0,
      duration_minutes = 0,
      airport_pickup = false,
      extra_passengers = 0,
      stops = 0,
      waiting_minutes = 0,
      flat_zone = null,
      at = null,
    } = await req.json();

    if (!carrier_id) return Response.json({ error: "carrier_id required" }, { status: 400 });

    const sr = base44.asServiceRole.entities;
    const carriers = await sr.Carrier.filter({ id: carrier_id });
    const carrier = carriers[0];
    if (!carrier) return Response.json({ error: "Carrier not found" }, { status: 404 });

    const cards = await sr.CarrierRateCard.filter({ carrier_id });
    const card = cards[0];
    if (!card) return Response.json({ error: "Carrier has no rate card" }, { status: 404 });

    const miles = Math.max(0, Number(distance_miles) || 0);
    const minutes = Math.max(0, Number(duration_minutes) || 0);
    const pax = Math.max(0, Number(extra_passengers) || 0);
    const stopCount = Math.max(0, Number(stops) || 0);
    const waitMin = Math.max(0, Number(waiting_minutes) || 0);
    const when = at ? new Date(at) : new Date();

    const isTaxi = carrier.carrier_type === "taxi" || card.card_type === "taxi_official";

    // Tarifa oficial (techo legal para taxi)
    const official = (await sr.OfficialRateTable.filter({}, "-created_date", 1).catch(() => []))[0];
    const off = { ...DEFAULTS, ...(official || {}) };

    const breakdown: { label: string; amount: number }[] = [];
    let total = 0;

    // Tarifa plana (precio cerrado)
    const flats = isTaxi ? official?.flat_rates || card.flat_rates || [] : card.flat_rates || [];
    const flat = flat_zone ? flats.find((f: any) => f.zone_name === flat_zone) : null;

    if (flat) {
      breakdown.push({ label: `${flat.zone_name} (flat rate)`, amount: round(flat.amount) });
      total = Number(flat.amount);
      if (airport_pickup && isTaxi) {
        breakdown.push({ label: "Airport initial charge", amount: round(off.airport_initial_charge) });
        total += Number(off.airport_initial_charge);
      }
    } else if (isTaxi) {
      const base = Number(off.base_fare);
      const included = Number(off.included_distance_miles);
      const perEighth = Number(off.per_additional_eighth);
      const extraMiles = Math.max(0, miles - included);
      const eighths = Math.ceil(extraMiles / 0.125);
      const distanceCharge = eighths * perEighth;

      breakdown.push({ label: "Base fare (first 1/8 mile)", amount: round(base) });
      if (distanceCharge > 0) breakdown.push({ label: `Distance (${eighths} x 1/8 mile)`, amount: round(distanceCharge) });

      total = base + distanceCharge;

      if (waitMin > 0) {
        const wait = (Number(off.waiting_per_hour) / 60) * waitMin;
        breakdown.push({ label: `Waiting (${waitMin} min)`, amount: round(wait) });
        total += wait;
      }
      if (pax > 0) {
        const extra = pax * Number(off.extra_passenger_fee);
        breakdown.push({ label: `Extra passengers (${pax})`, amount: round(extra) });
        total += extra;
      }
      if (airport_pickup) {
        breakdown.push({ label: "Airport initial charge", amount: round(off.airport_initial_charge) });
        total += Number(off.airport_initial_charge);
      }
    } else {
      const base = Number(card.base_fare || 0);
      const perMile = Number(card.per_mile || 0);
      const perMinute = Number(card.per_minute || 0);
      const distanceCharge = miles * perMile;
      const timeCharge = minutes * perMinute;

      breakdown.push({ label: "Base fare", amount: round(base) });
      if (distanceCharge > 0) breakdown.push({ label: `Distance (${round(miles)} mi)`, amount: round(distanceCharge) });
      if (timeCharge > 0) breakdown.push({ label: `Time (${minutes} min)`, amount: round(timeCharge) });

      total = base + distanceCharge + timeCharge;

      if (waitMin > 0) {
        const wait = (Number(card.waiting_per_hour || 0) / 60) * waitMin;
        breakdown.push({ label: `Waiting (${waitMin} min)`, amount: round(wait) });
        total += wait;
      }
      if (stopCount > 0) {
        const stopCharge = stopCount * Number(card.stop_fee || 0);
        breakdown.push({ label: `Stops (${stopCount})`, amount: round(stopCharge) });
        total += stopCharge;
      }
      if (pax > 0) {
        const extra = pax * Number(card.extra_passenger_fee || 0);
        breakdown.push({ label: `Extra passengers (${pax})`, amount: round(extra) });
        total += extra;
      }
      if (airport_pickup) {
        breakdown.push({ label: "Airport initial charge", amount: round(card.airport_initial_charge || 0) });
        total += Number(card.airport_initial_charge || 0);
      }

      // Factores de demanda definidos por el carrier
      const multipliers = (card.demand_multipliers || []).filter((m: any) => matchesWindow(m, when));
      if (multipliers.length) {
        const best = multipliers.reduce((a: any, b: any) => (Number(b.multiplier) > Number(a.multiplier) ? b : a));
        const mult = Number(best.multiplier) || 1;
        if (mult > 1) {
          const surcharge = total * (mult - 1);
          breakdown.push({ label: `Carrier demand factor (${mult}x)`, amount: round(surcharge) });
          total += surcharge;
        }
      }

      const minFare = Number(card.minimum_fare || 0);
      if (minFare > 0 && total < minFare) {
        breakdown.push({ label: "Minimum fare adjustment", amount: round(minFare - total) });
        total = minFare;
      }
    }

    return Response.json({
      success: true,
      carrier_id: carrier.id,
      carrier_name: carrier.company_name,
      carrier_type: carrier.carrier_type,
      card_type: card.card_type,
      card_locked: Boolean(card.locked),
      distance_miles: round(miles),
      duration_minutes: minutes,
      total: round(total),
      breakdown,
      commission: 0,
      platform_commission: 0,
      official_ceiling_applied: isTaxi,
      currency: "USD",
    });
  } catch (error: any) {
    console.error("calculateCarrierFare error:", error);
    return Response.json({ error: error.message || "Fare calculation failed" }, { status: 500 });
  }
}