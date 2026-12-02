import { createClientFromRequest } from "npm:@base44/sdk@0.8.54";
import { toArray, nyDateString } from "../../shared/driverAccess.ts";

/**
 * EXPIRE DAY PASSES (scheduled daily)
 * Unused credits never carry over: passes from previous days become expired.
 * Passes with 0 remaining today become exhausted.
 */
export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e: any) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
    if (user.role !== "admin") return Response.json({ error: "Forbidden" }, { status: 403 });

    const sr = base44.asServiceRole.entities;
    const today = nyDateString();
    const active = toArray(await sr.DriverDayPass.filter({ status: "active" }, "-created_date", 5000).catch(() => []));

    const toExpire = active.filter((p: any) => p.date < today);
    const toExhaust = active.filter((p: any) => p.date >= today && (p.credits_remaining || 0) <= 0);

    if (toExpire.length) await sr.DriverDayPass.bulkUpdate(toExpire.map((p: any) => ({ id: p.id, status: "expired" })));
    if (toExhaust.length) await sr.DriverDayPass.bulkUpdate(toExhaust.map((p: any) => ({ id: p.id, status: "exhausted" })));

    return Response.json({ success: true, expired: toExpire.length, exhausted: toExhaust.length });
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}