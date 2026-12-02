import { toArray, nyDateString } from "./driverAccess.ts";

/** Map a Stripe subscription status to our DriverSubscription status. */
export function mapStripeSubStatus(s: string): string {
  if (s === "active") return "active";
  if (s === "trialing") return "trial";
  if (s === "past_due" || s === "unpaid") return "past_due";
  if (s === "canceled") return "cancelled";
  return "expired";
}

/** Create a day pass from a paid Stripe Checkout session (idempotent by session id). */
export async function grantDayPassFromSession(base44: any, session: any) {
  const sr = base44.asServiceRole.entities;
  const existing = toArray(await sr.DriverDayPass.filter({ stripe_session_id: session.id }, "-created_date", 1).catch(() => []));
  if (existing[0]) return existing[0];

  const md = session.metadata || {};
  const credits = Number(md.credits_per_day || 0);
  const today = nyDateString();

  return await sr.DriverDayPass.create({
    driver_email: md.driver_email,
    driver_id: md.driver_id || null,
    plan_id: md.plan_id || null,
    plan_name: md.plan_name || "",
    date: today,
    credits_total: credits,
    credits_used: 0,
    credits_remaining: credits,
    status: "active",
    price: session.amount_total != null ? session.amount_total / 100 : null,
    stripe_session_id: session.id,
    stripe_payment_intent_id: session.payment_intent || null,
  });
}

/** Create or update a driver subscription keyed by Stripe subscription id. */
export async function upsertDriverSubscription(base44: any, data: any) {
  const sr = base44.asServiceRole.entities;
  const existing = toArray(await sr.DriverSubscription.filter({ stripe_subscription_id: data.stripe_subscription_id }, "-created_date", 1).catch(() => []));
  if (existing[0]) {
    return await sr.DriverSubscription.update(existing[0].id, data);
  }
  return await sr.DriverSubscription.create(data);
}

/** Grant a day pass from a provider-confirmed checkout (idempotent by checkout id). */
export async function grantDayPassFromCheckout(base44: any, p: any) {
  const sr = base44.asServiceRole.entities;
  const existing = toArray(await sr.DriverDayPass.filter({ stripe_session_id: p.checkout_id }, "-created_date", 1).catch(() => []));
  if (existing[0]) return existing[0];

  const credits = Number(p.credits_per_day || 0);
  return await sr.DriverDayPass.create({
    driver_email: p.driver_email,
    driver_id: p.driver_id || null,
    plan_id: p.plan_id,
    plan_name: p.plan_name || "",
    date: nyDateString(),
    credits_total: credits,
    credits_used: 0,
    credits_remaining: credits,
    status: "active",
    price: p.amount != null ? Number(p.amount) : null,
    stripe_session_id: p.checkout_id,
  });
}

/** Grant or renew a driver subscription from a provider-confirmed checkout. */
export async function grantSubscriptionFromCheckout(base44: any, p: any) {
  const sr = base44.asServiceRole.entities;
  const now = new Date();
  const end = new Date(now);
  if (p.plan_type === "weekly_subscription") end.setDate(end.getDate() + 7);
  else end.setMonth(end.getMonth() + 1);

  const existing = toArray(await sr.DriverSubscription.filter({ driver_email: p.driver_email }, "-created_date", 1).catch(() => []));
  const data = {
    driver_email: p.driver_email,
    driver_id: p.driver_id || null,
    plan_id: p.plan_id,
    plan_name: p.plan_name || "",
    plan_type: p.plan_type,
    status: "active",
    current_period_start: now.toISOString(),
    current_period_end: end.toISOString(),
    price: p.amount != null ? Number(p.amount) : null,
    auto_renew: true,
  };
  if (existing[0]) return await sr.DriverSubscription.update(existing[0].id, data);
  return await sr.DriverSubscription.create(data);
}

/**
 * Sweep pending access purchases and grant the ones the provider reports as paid.
 * Pass driverEmail to limit the sweep to one driver.
 */
export async function sweepPendingAccessPurchases(base44: any, driverEmail?: string) {
  const sr = base44.asServiceRole.entities;
  const query: any = { status: "pending" };
  if (driverEmail) query.driver_email = driverEmail;

  const pending = toArray(await sr.AccessPurchase.filter(query, "-created_date", 50).catch(() => []));
  let granted = 0;
  let processing = 0;

  for (const p of pending) {
    const res = await base44.asServiceRole.payments
      .listPurchases({ checkout_id: p.checkout_id })
      .catch(() => null);
    const item = res?.items?.[0];
    if (!item || item.status !== "paid") {
      processing++;
      continue;
    }

    if (p.plan_type === "day_pack") await grantDayPassFromCheckout(base44, p);
    else await grantSubscriptionFromCheckout(base44, p);

    await sr.AccessPurchase.update(p.id, { status: "paid", granted_at: new Date().toISOString() });
    granted++;
  }

  return { granted, processing, checked: pending.length };
}