import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

/**
 * CREATE ACCESS PAYMENT
 * Opens a Base44 Payments checkout for a driver access plan and saves a pending
 * AccessPurchase so the payment can be granted later from provider-confirmed data.
 */
export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e: any) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const { plan_id } = await req.json().catch(() => ({}));
    if (!plan_id) return Response.json({ error: "plan_id es requerido" }, { status: 400 });

    const plan = await base44.asServiceRole.entities.AccessPlan
      .get(plan_id)
      .catch((e: any) => (e.status === 404 ? null : Promise.reject(e)));
    if (!plan || !plan.active) return Response.json({ error: "Plan no disponible" }, { status: 404 });

    const cents = Math.round(Number(plan.price || 0) * 100);
    if (cents < 50) return Response.json({ error: "El precio mínimo es $0.50" }, { status: 400 });

    const isDayPass = plan.type === "day_pack";
    const item: any = { name: plan.name, amount: cents, quantity: 1 };
    if (!isDayPass) {
      item.recurring = { frequency: plan.type === "weekly_subscription" ? "week" : "month" };
    }

    const checkout = await base44.asServiceRole.payments.createCheckout({
      items: [item],
      success_path: "/DriverAccess",
    });

    await base44.asServiceRole.entities.AccessPurchase.create({
      driver_email: user.email,
      driver_id: null,
      plan_id: plan.id,
      plan_name: plan.name,
      plan_type: plan.type,
      amount: Number(plan.price || 0),
      credits_per_day: Number(plan.credits_per_day || 0),
      checkout_id: checkout.checkout_id,
      status: "pending",
    });

    return Response.json({ success: true, redirect_url: checkout.redirect_url });
  } catch (error: any) {
    return Response.json({ error: error.message || "No se pudo iniciar el pago" }, { status: 500 });
  }
}