import { createClientFromRequest } from "npm:@base44/sdk@0.8.54";

/**
 * CRM SMART TAGS (Bloque F)
 * Recalcula las etiquetas automáticas de cada ficha del CRM con datos reales:
 * carrier activo, registro incompleto, documento por vencer/vencido,
 * pasajero frecuente y lead frío. Solo admin.
 */

const COLD_DAYS = 30;

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e: any) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user || user.role !== "admin") {
      return Response.json({ error: "Admin access required" }, { status: 403 });
    }

    const sr = base44.asServiceRole.entities;
    const contacts = await sr.CrmContact.list("-created_date", 500);
    const carriers = await sr.Carrier.list("-created_date", 500);
    const completed = await sr.Ride.filter({ status: "completed" }, "-created_date", 2000);

    const ridesByEmail = new Map<string, number>();
    for (const r of completed) {
      if (!r.passenger_email) continue;
      ridesByEmail.set(r.passenger_email, (ridesByEmail.get(r.passenger_email) || 0) + 1);
    }

    const now = Date.now();
    let updated = 0;
    const results: any[] = [];

    for (const c of contacts) {
      const tags = new Set<string>();

      const carrier =
        carriers.find((k: any) => k.id === c.linked_carrier_id) ||
        carriers.find((k: any) => k.contact_email === c.email || k.owner_email === c.email);

      if (carrier) {
        if (carrier.status === "active") tags.add("carrier activo");
        if (["pending_documents", "pending_verification"].includes(carrier.status)) {
          tags.add("registro incompleto");
        }
        if (carrier.status === "suspended") tags.add("carrier suspendido");

        const days = Math.min(
          carrier.days_to_insurance_expiry ?? 999,
          carrier.days_to_dps_expiry ?? 999
        );
        if (days < 0) tags.add("documento vencido");
        else if (days <= 30) tags.add("documento por vencer");
      }

      const rides = ridesByEmail.get(c.email) || 0;
      if (rides >= 5) tags.add("pasajero frecuente");

      const last = c.last_activity_at ? new Date(c.last_activity_at).getTime() : null;
      if (last && (now - last) / 86400000 > COLD_DAYS) tags.add("lead frío");
      if (!last && c.status === "lead") tags.add("lead frío");

      const next = Array.from(tags).sort();
      const current = Array.isArray(c.tags) ? [...c.tags].sort() : [];
      if (JSON.stringify(next) !== JSON.stringify(current)) {
        await sr.CrmContact.update(c.id, { tags: next });
        updated += 1;
        results.push({ id: c.id, email: c.email, tags: next });
      }
    }

    return Response.json({ success: true, checked: contacts.length, updated, changes: results });
  } catch (error: any) {
    console.error("crmRefreshTags error:", error);
    return Response.json({ error: error.message || "Tag refresh failed" }, { status: 500 });
  }
}