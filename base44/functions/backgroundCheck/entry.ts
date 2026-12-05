import { createClientFromRequest } from "npm:@base44/sdk@0.8.54";

/**
 * BACKGROUND CHECK (real Checkr)
 * Crea el candidato y el reporte en Checkr. No hay auto-aprobación:
 * el estado queda "pending" hasta que Checkr entregue el resultado por webhook.
 * El conductor debe estar en la lista de un carrier afiliado.
 */

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e: any) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user || user.role !== "admin") {
      return Response.json({ error: "Admin access required" }, { status: 403 });
    }

    const { driver_email, carrier_driver_id } = await req.json();
    if (!driver_email && !carrier_driver_id) {
      return Response.json({ error: "driver_email or carrier_driver_id required" }, { status: 400 });
    }

    const sr = base44.asServiceRole.entities;

    const roster = carrier_driver_id
      ? await sr.CarrierDriver.filter({ id: carrier_driver_id })
      : await sr.CarrierDriver.filter({ driver_email });
    const carrierDriver = roster[0];
    if (!carrierDriver) {
      return Response.json(
        { error: "Driver is not linked to an affiliated carrier" },
        { status: 400 }
      );
    }

    const email = carrierDriver.driver_email;
    const profiles = await sr.DriverProfile.filter({ user_email: email });
    const profile = profiles[0];
    if (!profile) return Response.json({ error: "Driver profile not found" }, { status: 404 });

    const documents = await sr.Document.filter({ user_email: email, status: "approved" });
    const requiredDocs = ["license_front", "license_back", "vehicle_registration", "selfie_with_id"];
    const missing = requiredDocs.filter((dt) => !documents.some((d: any) => d.document_type === dt));
    if (missing.length) {
      return Response.json({ error: "Required documents are not approved yet", missing }, { status: 400 });
    }

    const apiKey = Deno.env.get("CHECKR_API_KEY");
    if (!apiKey) {
      return Response.json(
        {
          error:
            "Automated background checks are not enabled. Approve or reject this driver manually from the admin driver verification panel.",
          code: "manual_review_required",
        },
        { status: 400 }
      );
    }

    const authHeader = "Basic " + btoa(`${apiKey}:`);
    const nameParts = String(carrierDriver.driver_name || profile.full_name || "").trim().split(/\s+/);
    const firstName = nameParts[0] || "";
    const lastName = nameParts.slice(1).join(" ") || "";

    let candidateId = carrierDriver.checkr_candidate_id;
    if (!candidateId) {
      const candRes = await fetch("https://api.checkr.com/v1/candidates", {
        method: "POST",
        headers: { Authorization: authHeader, "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          first_name: firstName,
          last_name: lastName,
          phone: carrierDriver.phone || profile.phone || undefined,
          zipcode: profile.zipcode || undefined,
        }),
      });
      const cand = await candRes.json();
      if (!candRes.ok) {
        console.error("Checkr candidate error:", cand);
        return Response.json({ error: cand?.error || "Checkr rejected the candidate" }, { status: 502 });
      }
      candidateId = cand.id;
    }

    const repRes = await fetch("https://api.checkr.com/v1/reports", {
      method: "POST",
      headers: { Authorization: authHeader, "Content-Type": "application/json" },
      body: JSON.stringify({ candidate_id: candidateId, package: "driver_pro" }),
    });
    const report = await repRes.json();
    if (!repRes.ok) {
      console.error("Checkr report error:", report);
      return Response.json({ error: report?.error || "Checkr rejected the report" }, { status: 502 });
    }

    await sr.CarrierDriver.update(carrierDriver.id, {
      checkr_candidate_id: candidateId,
      checkr_report_id: report.id,
      background_check_status: "pending",
    });
    await sr.DriverProfile.update(profile.id, { background_check_status: "pending" });

    await base44.asServiceRole.functions
      .invoke("sendNotification", {
        user_email: email,
        type: "info",
        title: "Background check started",
        message: "Your background check is now running with Checkr. You will be notified when the result arrives.",
      })
      .catch((e: any) => console.error("notify failed", e?.message));

    return Response.json({
      success: true,
      status: "pending",
      checkr_candidate_id: candidateId,
      checkr_report_id: report.id,
    });
  } catch (error: any) {
    console.error("backgroundCheck error:", error);
    return Response.json({ error: error.message || "Failed to start background check" }, { status: 500 });
  }
}