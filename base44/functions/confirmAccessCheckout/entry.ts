import Stripe from "npm:stripe@17.4.0";
import { createClientFromRequest } from "npm:@base44/sdk@0.8.54";
import { grantDayPassFromSession, upsertDriverSubscription, mapStripeSubStatus } from "../../shared/accessGrant.ts";

/**
 * CONFIRM ACCESS CHECKOUT
 * Called by the driver after returning from Stripe Checkout. Verifies the session
 * with Stripe and grants access (idempotent). Never trusts the client alone.
 */

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e: any) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const key = Deno.env.get("STRIPE_SECRET_KEY");
    if (!key) return Response.json({ error: "Stripe no configurado" }, { status: 500 });
    const stripe = new Stripe(key, { apiVersion: "2024-12-18.acacia" });

    const { session_id } = await req.json().catch(() => ({}));
    if (!session_id) return Response.json({ error: "session_id requerido" }, { status: 400 });

    const session = await stripe.checkout.sessions.retrieve(session_id, { expand: ["subscription"] });
    const md = session.metadata || {};
    if (md.driver_email && md.driver_email !== user.email && user.role !== "admin") {
      return Response.json({ error: "No autorizado" }, { status: 403 });
    }

    if (session.mode === "payment") {
      if (session.payment_status !== "paid") {
        return Response.json({ success: true, status: "processing" });
      }
      await grantDayPassFromSession(base44, session);
      return Response.json({ success: true, status: "granted", mode: "day_pass" });
    }

    const sub: any = session.subscription;
    if (sub && typeof sub === "object") {
      await upsertDriverSubscription(base44, {
        driver_email: md.driver_email || user.email,
        driver_id: md.driver_id || null,
        plan_id: md.plan_id || null,
        plan_name: md.plan_name || null,
        plan_type: md.plan_type || null,
        status: mapStripeSubStatus(sub.status),
        current_period_start: sub.current_period_start ? new Date(sub.current_period_start * 1000).toISOString() : null,
        current_period_end: sub.current_period_end ? new Date(sub.current_period_end * 1000).toISOString() : null,
        stripe_customer_id: typeof sub.customer === "string" ? sub.customer : sub.customer?.id || null,
        stripe_subscription_id: sub.id,
        auto_renew: !sub.cancel_at_period_end,
        price: session.amount_total != null ? session.amount_total / 100 : null,
      });
      return Response.json({ success: true, status: "granted", mode: "subscription" });
    }

    return Response.json({ success: true, status: "processing" });
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}