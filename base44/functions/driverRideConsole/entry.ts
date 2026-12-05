import { createClientFromRequest } from "npm:@base44/sdk@0.8.54";
import { computeCarrierFare, computeSettlement } from "../../shared/carrierFare.ts";

/**
 * DRIVER RIDE CONSOLE
 * Pantalla del viaje activo del conductor:
 *  - active:      viaje en curso (aceptado o en progreso)
 *  - recalculate: agrega/quita pasajeros extra y recalcula la tarifa con la tarjeta del carrier
 *  - start / complete / cancel: transiciones de estado
 * El reparto del pago (Bloque 5) se calcula al completar: 0% comisión, costos de terceros a la vista.
 */

const ACTIVE = ["accepted", "in_progress"];

async function resolveCarrier(sr: any, ride: any) {
  let carrierId = ride.carrier_id;
  if (!carrierId && ride.driver_email) {
    const roster = await sr.CarrierDriver.filter({ driver_email: ride.driver_email });
    const active = roster.find((r: any) => r.status === "active") || roster[0];
    carrierId = active?.carrier_id;
  }
  if (!carrierId) return null;
  const carrier = (await sr.Carrier.filter({ id: carrierId }))[0];
  if (!carrier) return null;
  const card = (await sr.CarrierRateCard.filter({ carrier_id: carrierId }))[0];
  if (!card) return null;
  return { carrier, card };
}

function rideMiles(ride: any) {
  if (ride.distance_miles) return Number(ride.distance_miles);
  if (ride.distance_km) return Number(ride.distance_km) * 0.621371;
  return 0;
}

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e: any) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json().catch(() => ({} as any));
    const action = body.action || "active";
    const sr = base44.asServiceRole.entities;

    let ride: any = null;
    if (body.ride_id) {
      ride = (await sr.Ride.filter({ id: body.ride_id }))[0];
    } else {
      const rows = await sr.Ride.filter(
        { driver_email: user.email, status: { $in: ACTIVE } },
        "-created_date",
        1
      );
      ride = rows[0] || null;
    }

    if (!ride) {
      if (action === "active") return Response.json({ success: true, ride: null });
      return Response.json({ error: "Ride not found" }, { status: 404 });
    }

    const isDriver = ride.driver_email === user.email;
    if (!isDriver && user.role !== "admin") {
      return Response.json({ error: "This ride belongs to another driver" }, { status: 403 });
    }

    if (action === "active") {
      return Response.json({ success: true, ride });
    }

    if (action === "recalculate") {
      if (!ACTIVE.includes(ride.status)) {
        return Response.json({ error: "Only an active ride can be recalculated" }, { status: 400 });
      }

      const resolved = await resolveCarrier(sr, ride);
      if (!resolved) {
        return Response.json(
          { error: "This ride is not linked to an affiliated carrier with a rate card" },
          { status: 400 }
        );
      }

      const miles = rideMiles(ride);
      if (!miles && !Number(ride.duration_minutes)) {
        return Response.json({ error: "The ride has no measured distance yet" }, { status: 400 });
      }

      const extra = Math.max(0, Math.min(8, Number(body.extra_passengers) || 0));
      const official = (await sr.OfficialRateTable.filter({}, "-created_date", 1).catch(() => []))[0];

      const fare = computeCarrierFare({
        carrier: resolved.carrier,
        card: resolved.card,
        official,
        distance_miles: miles,
        duration_minutes: ride.duration_minutes,
        airport_pickup: /airport|\bATL\b/i.test(ride.pickup_location || ""),
        extra_passengers: extra,
      });

      const settlement = computeSettlement(fare.total, ride.payment_method);

      const updated = await sr.Ride.update(ride.id, {
        carrier_id: resolved.carrier.id,
        carrier_name: resolved.carrier.company_name,
        rate_card_id: resolved.card.id,
        extra_passengers: extra,
        passenger_count: 1 + extra,
        extra_passenger_total: fare.extra_passenger_total,
        fare_breakdown: fare.breakdown,
        agreed_price: fare.total,
        airport_charge: fare.airport_charge,
        stripe_processing_fee: settlement.stripe_processing_fee,
        carrier_payout: settlement.carrier_payout,
        platform_commission: 0,
        fare_recalculated_at: new Date().toISOString(),
      });

      return Response.json({
        success: true,
        ride: updated,
        total: fare.total,
        breakdown: fare.breakdown,
        passenger_count: 1 + extra,
        carrier_payout: settlement.carrier_payout,
        stripe_processing_fee: settlement.stripe_processing_fee,
        platform_commission: 0,
      });
    }

    if (action === "start") {
      if (ride.status !== "accepted") {
        return Response.json({ error: "Ride is not in accepted state" }, { status: 400 });
      }
      const updated = await sr.Ride.update(ride.id, {
        status: "in_progress",
        trip_started_at: new Date().toISOString(),
      });
      return Response.json({ success: true, ride: updated });
    }

    if (action === "complete") {
      if (ride.status !== "in_progress") {
        return Response.json({ error: "Ride is not in progress" }, { status: 400 });
      }

      const resolved = await resolveCarrier(sr, ride);
      let total = Number(ride.agreed_price) || 0;
      let breakdown = ride.fare_breakdown || [];

      if (resolved) {
        const official = (await sr.OfficialRateTable.filter({}, "-created_date", 1).catch(() => []))[0];
        const fare = computeCarrierFare({
          carrier: resolved.carrier,
          card: resolved.card,
          official,
          distance_miles: rideMiles(ride),
          duration_minutes: ride.duration_minutes,
          airport_pickup: /airport|\bATL\b/i.test(ride.pickup_location || ""),
          extra_passengers: ride.extra_passengers || 0,
        });
        total = fare.total;
        breakdown = fare.breakdown;
      }

      const settlement = computeSettlement(total, ride.payment_method);
      const connectReady = resolved?.carrier?.stripe_connect_status === "verified";
      const settlementStatus =
        ride.payment_method === "cash"
          ? "settled"
          : connectReady
          ? "pending"
          : "blocked_connect";

      const updated = await sr.Ride.update(ride.id, {
        status: "completed",
        agreed_price: total,
        fare_breakdown: breakdown,
        carrier_id: resolved?.carrier?.id || ride.carrier_id,
        carrier_name: resolved?.carrier?.company_name || ride.carrier_name,
        stripe_processing_fee: settlement.stripe_processing_fee,
        carrier_payout: settlement.carrier_payout,
        platform_commission: 0,
        settlement_status: settlementStatus,
        settled_at: ride.payment_method === "cash" ? new Date().toISOString() : null,
        trip_completed_at: new Date().toISOString(),
      });

      return Response.json({
        success: true,
        ride: updated,
        total,
        breakdown,
        carrier_payout: settlement.carrier_payout,
        stripe_processing_fee: settlement.stripe_processing_fee,
        platform_commission: 0,
        settlement_status: settlementStatus,
      });
    }

    if (action === "cancel") {
      const updated = await sr.Ride.update(ride.id, {
        status: "cancelled",
        cancelled_at: new Date().toISOString(),
        cancelled_by: isDriver ? "driver" : "admin",
      });
      return Response.json({ success: true, ride: updated });
    }

    return Response.json({ error: "Unknown action" }, { status: 400 });
  } catch (error: any) {
    console.error("driverRideConsole error:", error);
    return Response.json({ error: error.message || "Ride console failed" }, { status: 500 });
  }
}