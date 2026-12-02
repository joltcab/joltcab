import Stripe from "npm:stripe@17.4.0";
import { createClientFromRequest } from "npm:@base44/sdk@0.8.54";
import { grantDayPassFromSession, upsertDriverSubscription, mapStripeSubStatus } from "../../shared/accessGrant.ts";
import { toArray } from "../../shared/driverAccess.ts";

/**
 * STRIPE ACCESS WEBHOOK
 * Activates driver access from Stripe events. Public endpoint, verified by signature.
 * Events: checkout.session.completed, invoice.paid, invoice.payment_failed,
 *         customer.subscription.updated, customer.subscription.deleted
 */

export default async function (req: Request): Promise<Response> {
  try {
    const key = Deno.env.get("STRIPE_SECRET_KEY");
    const secret = Deno.env.get("STRIPE_WEBHOOK_SECRET");
    if (!key || !secret) return Response.json({ error: "Stripe webhook no configurado" }, { status: 500 });
    const stripe = new Stripe(key, { apiVersion: "2024-12-18.acacia" });

    const sig = req.headers.get("stripe-signature") || "";
    const body = await req.text();

    let event: any;
    try {
      event = await stripe.webhooks.constructEventAsync(body, sig, secret);
    } catch (err: any) {
      return Response.json({ error: "Firma inválida" }, { status: 400 });
    }

    const base44 = createClientFromRequest(req);
    const sr = base44.asServiceRole.entities;

    const syncSubscription = async (subscriptionId: string, md: any) => {
      const sub: any = await stripe.subscriptions.retrieve(subscriptionId);
      const meta = md || sub.metadata || {};
      await upsertDriverSubscription(base44, {
        driver_email: meta.driver_email,
        driver_id: meta.driver_id || null,
        plan_id: meta.plan_id || null,
        plan_name: meta.plan_name || null,
        plan_type: meta.plan_type || null,
        status: mapStripeSubStatus(sub.status),
        current_period_start: sub.current_period_start ? new Date(sub.current_period_start * 1000).toISOString() : null,
        current_period_end: sub.current_period_end ? new Date(sub.current_period_end * 1000).toISOString() : null,
        stripe_customer_id: typeof sub.customer === "string" ? sub.customer : sub.customer?.id || null,
        stripe_subscription_id: sub.id,
        auto_renew: !sub.cancel_at_period_end,
        price: null,
      });
    };

    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object;
        if (session.mode === "payment") {
          await grantDayPassFromSession(base44, session);
        } else if (session.subscription) {
          const subId = typeof session.subscription === "string" ? session.subscription : session.subscription.id;
          await syncSubscription(subId, session.metadata);
        }
        break;
      }
      case "invoice.paid": {
        const inv = event.data.object;
        if (inv.subscription) await syncSubscription(inv.subscription, null);
        break;
      }
      case "invoice.payment_failed": {
        const inv = event.data.object;
        if (inv.subscription) {
          const existing = toArray(await sr.DriverSubscription.filter({ stripe_subscription_id: inv.subscription }, "-created_date", 1).catch(() => []));
          if (existing[0]) await sr.DriverSubscription.update(existing[0].id, { status: "past_due" });
        }
        break;
      }
      case "customer.subscription.updated":
      case "customer.subscription.deleted": {
        const sub = event.data.object;
        const existing = toArray(await sr.DriverSubscription.filter({ stripe_subscription_id: sub.id }, "-created_date", 1).catch(() => []));
        if (existing[0]) {
          await sr.DriverSubscription.update(existing[0].id, {
            status: event.type === "customer.subscription.deleted" ? "cancelled" : mapStripeSubStatus(sub.status),
            current_period_start: sub.current_period_start ? new Date(sub.current_period_start * 1000).toISOString() : existing[0].current_period_start,
            current_period_end: sub.current_period_end ? new Date(sub.current_period_end * 1000).toISOString() : existing[0].current_period_end,
            auto_renew: !sub.cancel_at_period_end,
          });
        }
        break;
      }
      default:
        break;
    }

    return Response.json({ received: true });
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}