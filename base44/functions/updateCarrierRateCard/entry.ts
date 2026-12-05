import { createClientFromRequest } from "npm:@base44/sdk@0.8.54";

/**
 * UPDATE CARRIER RATE CARD
 * El carrier edita su propia tarjeta (solo limosina).
 * La tarjeta de taxi está bloqueada a la tarifa oficial y no se puede modificar.
 * Cada cambio queda registrado con fecha y hora como evidencia de que son sus tarifas.
 */

const EDITABLE = [
  "base_fare",
  "included_distance_miles",
  "per_mile",
  "per_minute",
  "waiting_per_hour",
  "extra_passenger_fee",
  "airport_initial_charge",
  "cancellation_fee",
  "stop_fee",
  "minimum_fare",
  "hourly_rate",
];

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e: any) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const { card_id, values = {}, flat_rates, demand_multipliers } = await req.json();
    if (!card_id) return Response.json({ error: "card_id required" }, { status: 400 });

    const sr = base44.asServiceRole.entities;
    const cards = await sr.CarrierRateCard.filter({ id: card_id });
    const card = cards[0];
    if (!card) return Response.json({ error: "Rate card not found" }, { status: 404 });

    if (user.role !== "admin" && card.carrier_owner_email !== user.email) {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }
    if (card.locked) {
      return Response.json(
        { error: "This rate card is locked to the official City of Atlanta taxi rates" },
        { status: 403 }
      );
    }

    const patch: Record<string, any> = {};
    const changes: string[] = [];

    for (const field of EDITABLE) {
      if (values[field] === undefined || values[field] === null || values[field] === "") continue;
      const num = Number(values[field]);
      if (Number.isNaN(num) || num < 0) {
        return Response.json({ error: `${field} must be a positive number` }, { status: 400 });
      }
      if (Number(card[field] || 0) !== num) {
        changes.push(`${field}: ${card[field] ?? 0} -> ${num}`);
        patch[field] = num;
      }
    }

    if (Array.isArray(flat_rates)) {
      const clean = flat_rates
        .filter((f: any) => f?.zone_name && f?.amount !== "" && f?.amount !== undefined)
        .map((f: any) => ({ zone_name: String(f.zone_name), amount: Number(f.amount) || 0 }));
      if (JSON.stringify(clean) !== JSON.stringify(card.flat_rates || [])) {
        changes.push(`flat_rates updated (${clean.length})`);
        patch.flat_rates = clean;
      }
    }

    if (Array.isArray(demand_multipliers)) {
      const clean = demand_multipliers
        .filter((m: any) => Number(m?.multiplier) > 1)
        .map((m: any) => ({
          day: m.day || "",
          start_time: m.start_time || "",
          end_time: m.end_time || "",
          multiplier: Number(m.multiplier),
        }));
      if (JSON.stringify(clean) !== JSON.stringify(card.demand_multipliers || [])) {
        changes.push(`demand_multipliers updated (${clean.length})`);
        patch.demand_multipliers = clean;
      }
    }

    if (!changes.length) return Response.json({ success: true, card, changes: [] });

    const nowIso = new Date().toISOString();
    const history = [
      ...(card.history || []),
      {
        changed_at: nowIso,
        changed_by: user.full_name || user.email,
        changed_by_email: user.email,
        changes: changes.join("; "),
      },
    ].slice(-100);

    const updated = await sr.CarrierRateCard.update(card.id, {
      ...patch,
      history,
      last_changed_at: nowIso,
      effective_from: nowIso,
    });

    return Response.json({ success: true, card: updated, changes });
  } catch (error: any) {
    console.error("updateCarrierRateCard error:", error);
    return Response.json({ error: error.message || "Failed to update rate card" }, { status: 500 });
  }
}