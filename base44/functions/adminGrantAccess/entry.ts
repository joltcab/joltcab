import { createClientFromRequest } from "npm:@base44/sdk@0.8.54";
import { nyDateString } from "../../shared/driverAccess.ts";

/** Admin: manually grant or adjust a driver's access. */
export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e: any) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
    if (user.role !== "admin") return Response.json({ error: "Forbidden" }, { status: 403 });

    const sr = base44.asServiceRole.entities;
    const body = await req.json().catch(() => ({}));
    const { driver_email, mode, plan_id, days = 7, status = "active" } = body;
    if (!driver_email || !mode) return Response.json({ error: "driver_email y mode requeridos" }, { status: 400 });

    const plan = plan_id
      ? await sr.AccessPlan.get(plan_id).catch((e: any) => (e.status === 404 ? null : Promise.reject(e)))
      : null;

    if (mode === "day_pass") {
      const credits = plan?.credits_per_day || Number(body.credits_per_day || 0);
      const rec = await sr.DriverDayPass.create({
        driver_email,
        plan_id: plan?.id || null,
        plan_name: plan?.name || "Manual",
        date: nyDateString(),
        credits_total: credits,
        credits_used: 0,
        credits_remaining: credits,
        status: "active",
        price: 0,
      });
      return Response.json({ success: true, day_pass: rec });
    }

    const now = new Date();
    const end = new Date(now.getTime() + Number(days) * 24 * 60 * 60 * 1000);
    const rec = await sr.DriverSubscription.create({
      driver_email,
      plan_id: plan?.id || null,
      plan_name: plan?.name || "Manual",
      plan_type: plan?.type || "weekly_subscription",
      status,
      current_period_start: now.toISOString(),
      current_period_end: end.toISOString(),
      auto_renew: false,
      price: 0,
    });
    return Response.json({ success: true, subscription: rec });
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}