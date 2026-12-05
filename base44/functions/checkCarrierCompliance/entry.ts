import { createClientFromRequest } from "npm:@base44/sdk@0.8.54";

/**
 * CHECK CARRIER COMPLIANCE (scheduled daily)
 * - Calcula días hasta el vencimiento del seguro y del certificado DPS.
 * - Avisa a 30, 15 y 7 días.
 * - Suspende automáticamente al carrier (y a sus conductores) cuando un documento vence.
 * - Reactiva cuando el documento se renueva.
 */

const DAY = 24 * 60 * 60 * 1000;
const ALERT_DAYS = [30, 15, 7];

function daysUntil(dateStr: string | null | undefined): number | null {
  if (!dateStr) return null;
  const t = new Date(dateStr).getTime();
  if (Number.isNaN(t)) return null;
  return Math.ceil((t - Date.now()) / DAY);
}

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e: any) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
    if (user.role !== "admin") return Response.json({ error: "Forbidden" }, { status: 403 });

    const sr = base44.asServiceRole.entities;
    const carriers = await sr.Carrier.filter({}, "-created_date", 2000).catch(() => []);
    const nowIso = new Date().toISOString();

    const result = { checked: carriers.length, alerts: 0, suspended: 0, reactivated: 0, drivers_suspended: 0 };

    for (const carrier of carriers) {
      const insDays = daysUntil(carrier.insurance_expiry);
      const dpsDays = daysUntil(carrier.dps_certificate_expiry);

      const expiredLabels: string[] = [];
      if (insDays !== null && insDays < 0) expiredLabels.push("insurance");
      if (dpsDays !== null && dpsDays < 0) expiredLabels.push("DPS certificate");

      // Avisos a 30 / 15 / 7 días
      for (const [label, days] of [["insurance", insDays], ["DPS certificate", dpsDays]] as [string, number | null][]) {
        if (days !== null && ALERT_DAYS.includes(days)) {
          result.alerts++;
          await base44.asServiceRole.functions
            .invoke("sendNotification", {
              user_email: carrier.owner_email,
              type: "alert",
              title: `Document expiring in ${days} days`,
              message: `Your ${label} expires in ${days} days. Upload the renewed document to keep receiving trips.`,
            })
            .catch((e: any) => console.error("alert notify failed", e?.message));
        }
      }

      const patch: Record<string, any> = {
        days_to_insurance_expiry: insDays,
        days_to_dps_expiry: dpsDays,
        last_compliance_check: nowIso,
      };

      if (expiredLabels.length) {
        patch.compliance_status = "suspended";
        patch.compliance_notes = `Expired: ${expiredLabels.join(", ")}`;
        if (carrier.status !== "suspended") {
          patch.status = "suspended";
          patch.suspended_reason = `Expired document: ${expiredLabels.join(", ")}`;
          patch.suspended_at = nowIso;
          result.suspended++;
        }
      } else {
        const near = [insDays, dpsDays].some((d) => d !== null && d <= 30);
        patch.compliance_status = near ? "warning" : "ok";
        patch.compliance_notes = near ? "A document expires within 30 days" : "All documents current";
        // Reactivar solo si la suspensión fue por documentos
        if (carrier.status === "suspended" && String(carrier.suspended_reason || "").startsWith("Expired document")) {
          patch.status = "active";
          patch.suspended_reason = "";
          patch.suspended_at = null;
          result.reactivated++;
        }
      }

      await sr.Carrier.update(carrier.id, patch);

      // Conductores del carrier con endorsement vencido
      const roster = await sr.CarrierDriver.filter({ carrier_id: carrier.id }, "-created_date", 500).catch(() => []);
      for (const driver of roster) {
        const endorsementDays = daysUntil(driver.endorsement_expiry);
        if (endorsementDays !== null && endorsementDays < 0 && driver.status !== "suspended") {
          await sr.CarrierDriver.update(driver.id, {
            status: "suspended",
            suspension_reason: "Expired for-hire endorsement",
          });
          result.drivers_suspended++;
        }
      }
    }

    return Response.json({ success: true, ...result });
  } catch (error: any) {
    console.error("checkCarrierCompliance error:", error);
    return Response.json({ error: error.message || "Compliance check failed" }, { status: 500 });
  }
}