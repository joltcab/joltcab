import { createClientFromRequest } from "npm:@base44/sdk@0.8.54";

/**
 * CHECKR WEBHOOK
 * Recibe el resultado real del background check y actualiza al conductor.
 * Solo Checkr debe poder llamarlo: configura CHECKR_WEBHOOK_SECRET y envíalo
 * en el header x-webhook-secret al registrar la URL en Checkr.
 */

export default async function (req: Request): Promise<Response> {
  try {
    const expected = Deno.env.get("CHECKR_WEBHOOK_SECRET");
    if (expected && req.headers.get("x-webhook-secret") !== expected) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const event = await req.json();
    const type = event?.type || "";
    const report = event?.data?.object || {};

    if (!type.startsWith("report.")) {
      return Response.json({ success: true, ignored: type });
    }

    const reportId = report.id;
    if (!reportId) return Response.json({ error: "Missing report id" }, { status: 400 });

    const base44 = createClientFromRequest(req);
    const sr = base44.asServiceRole.entities;

    const roster = await sr.CarrierDriver.filter({ checkr_report_id: reportId });
    const carrierDriver = roster[0];
    if (!carrierDriver) {
      console.log("No carrier driver for report", reportId);
      return Response.json({ success: true, matched: false });
    }

    const result = String(report.result || "").toLowerCase();
    const completed = type === "report.completed" || String(report.status).toLowerCase() === "complete";

    if (!completed) {
      return Response.json({ success: true, status: "pending" });
    }

    const clear = result === "clear";
    const nowIso = new Date().toISOString();

    await sr.CarrierDriver.update(carrierDriver.id, {
      background_check_status: clear ? "clear" : "consider",
      status: clear ? "active" : "suspended",
      suspension_reason: clear ? "" : "Checkr result requires review",
      approved_at: clear ? nowIso : null,
      approved_by: clear ? "checkr" : "",
    });

    const profiles = await sr.DriverProfile.filter({ user_email: carrierDriver.driver_email });
    if (profiles[0]) {
      await sr.DriverProfile.update(profiles[0].id, {
        background_check_status: clear ? "approved" : "rejected",
      });
    }

    await base44.asServiceRole.functions
      .invoke("sendNotification", {
        user_email: carrierDriver.driver_email,
        type: clear ? "success" : "alert",
        title: clear ? "Background check cleared" : "Background check needs review",
        message: clear
          ? "Your background check is complete and cleared. You can go online with your carrier."
          : "Your background check returned a result that requires review. Contact your carrier.",
      })
      .catch((e: any) => console.error("notify failed", e?.message));

    return Response.json({ success: true, matched: true, result: clear ? "clear" : "consider" });
  } catch (error: any) {
    console.error("checkrWebhook error:", error);
    return Response.json({ error: error.message || "Webhook failed" }, { status: 500 });
  }
}