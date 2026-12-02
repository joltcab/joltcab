import { createClientFromRequest } from "npm:@base44/sdk@0.8.54";
import { toArray } from "../../shared/driverLoans.ts";

/** Search the verified-driver directory by name, email or phone (minimal fields). */
export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e: any) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const { query } = await req.json().catch(() => ({}));
    const q = String(query || "").trim().toLowerCase();
    if (q.length < 3) return Response.json({ success: true, results: [] });

    const sr = base44.asServiceRole.entities;
    const profiles = toArray(await sr.DriverProfile.list("-created_date", 500).catch(() => []));
    const results = profiles
      .filter((p: any) => p.user_email !== user.email && p.registration_status === "active" && p.identity_verified === true && p.background_check_status === "approved")
      .filter((p: any) =>
        (p.user_email || "").toLowerCase().includes(q) ||
        (p.phone || "").toLowerCase().includes(q) ||
        (p.full_name || "").toLowerCase().includes(q)
      )
      .slice(0, 20)
      .map((p: any) => ({ name: p.full_name || p.user_email, email: p.user_email, phone: p.phone || null }));

    return Response.json({ success: true, results });
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}