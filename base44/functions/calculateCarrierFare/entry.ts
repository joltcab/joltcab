import { createClientFromRequest } from "npm:@base44/sdk@0.8.54";
import { computeCarrierFare } from "../../shared/carrierFare.ts";

/**
 * CALCULATE CARRIER FARE
 * Cotiza con las millas/tiempo del sistema y la tarjeta del carrier asignado.
 *  - taxi: SIEMPRE usa la tarifa oficial de Atlanta (techo legal, sin surge).
 *  - limosina: usa la tarjeta propia del carrier y sus factores de demanda.
 * Comisión de plataforma: 0%.
 */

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

    const official = (await sr.OfficialRateTable.filter({}, "-created_date", 1).catch(() => []))[0];

    const fare = computeCarrierFare({
      carrier,
      card,
      official,
      distance_miles,
      duration_minutes,
      airport_pickup,
      extra_passengers,
      stops,
      waiting_minutes,
      flat_zone,
      at,
    });

    return Response.json({
      success: true,
      carrier_id: carrier.id,
      carrier_name: carrier.company_name,
      carrier_type: carrier.carrier_type,
      card_type: card.card_type,
      card_locked: fare.card_locked,
      distance_miles: fare.distance_miles,
      duration_minutes: Math.max(0, Number(duration_minutes) || 0),
      total: fare.total,
      breakdown: fare.breakdown,
      commission: 0,
      platform_commission: 0,
      official_ceiling_applied: fare.is_taxi,
      currency: "USD",
    });
  } catch (error: any) {
    console.error("calculateCarrierFare error:", error);
    return Response.json({ error: error.message || "Fare calculation failed" }, { status: 500 });
  }
}