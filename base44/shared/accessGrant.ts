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