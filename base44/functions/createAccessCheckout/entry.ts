import Stripe from "npm:stripe@17.4.0";
import { createClientFromRequest } from "npm:@base44/sdk@0.8.54";

/**
 * CREATE ACCESS CHECKOUT
 * Creates a Stripe Checkout session for a driver to buy access:
 * - weekly/monthly subscription (mode: subscription)
 * - day pass (mode: payment, one-time)
 */

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e: any) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const key = Deno.env.get("STRIPE_SECRET_KEY");
    if (!key) return Response.json({ error: "Stripe no está configurado. Falta STRIPE_SECRET_KEY." }, { status: 500 });
    const stripe = new Stripe(key, { apiVersion: "2024-12-18.acacia" });

    const body = await req.json().catch(() => ({}));
    const { plan_id } = body;
    if (!plan_id) return Response.json({ error: "plan_id es requerido" }, { status: 400 });

    const plan = await base44.asServiceRole.entities.AccessPlan.get(plan_id).catch((e: any) => (e.status === 404 ? null : Promise.reject(e)));
    if (!plan || !plan.active) return Response.json({ error: "Plan no disponible" }, { status: 404 });

    const origin = req.headers.get("origin") || req.headers.get("x-base44-app-url") || "https://joltcab.net";
    const isDayPass = plan.type === "day_pack";
    const interval = plan.type === "weekly_subscription" ? "week" : "month";

    const priceData: any = {
      currency: "usd",
      unit_amount: Math.round((plan.price || 0) * 100),
      product_data: { name: plan.name },
    };
    if (!isDayPass) priceData.recurring = { interval };

    const metadata = {
      driver_email: user.email,
      plan_id: plan.id,
      plan_name: plan.name,
      plan_type: plan.type,
      credits_per_day: String(plan.credits_per_day || 0),
    };

    const session = await stripe.checkout.sessions.create({
      mode: isDayPass ? "payment" : "subscription",
      customer_email: user.email,
      line_items: [{ price_data: priceData, quantity: 1 }],
      metadata,
      ...(isDayPass ? {} : { subscription_data: { metadata } }),
      success_url: `${origin}/DriverAccess?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/DriverAccess?checkout=cancel`,
    });

    return Response.json({ success: true, url: session.url, session_id: session.id });
  } catch (error: any) {
    return Response.json({ error: error.message || "No se pudo iniciar el pago" }, { status: 500 });
  }
}