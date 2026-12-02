import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

/**
 * REQUEST DRIVER PAYOUT
 * A driver requests settlement of all pending earnings. Only one open payout at
 * a time, so the same earnings can never be requested twice.
 */
export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e: any) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const sr = base44.asServiceRole.entities;
    const toArr = (r: any) => (Array.isArray(r) ? r : r?.items || []);

    const openPayouts = toArr(
      await sr.DriverPayout
        .filter({ driver_email: user.email, status: { $in: ["requested", "processing"] } }, "-created_date", 5)
        .catch(() => [])
    );
    if (openPayouts.length > 0) {
      return Response.json({ error: "Ya tienes una liquidación en proceso." }, { status: 400 });
    }

    const pending = toArr(
      await sr.DriverEarning
        .filter({ driver_email: user.email, payment_status: "pending" }, "-date", 500)
        .catch(() => [])
    );
    const earnings = pending.filter((e: any) => Number(e.total_earnings || 0) > 0);
    if (earnings.length === 0) {
      return Response.json({ error: "No tienes ganancias pendientes de liquidar." }, { status: 400 });
    }

    const amount = Math.round(earnings.reduce((s: number, e: any) => s + Number(e.total_earnings || 0), 0) * 100) / 100;
    if (amount < 1) return Response.json({ error: "El monto mínimo es $1.00" }, { status: 400 });

    const profiles = toArr(await sr.DriverProfile.filter({ user_email: user.email }, "-created_date", 1).catch(() => []));
    const profile = profiles[0] || null;

    const payout = await sr.DriverPayout.create({
      driver_email: user.email,
      driver_name: profile?.full_name || user.full_name || "",
      amount,
      status: "requested",
      method: "bank_transfer",
      requested_at: new Date().toISOString(),
      earning_ids: earnings.map((e: any) => e.id),
      earnings_count: earnings.length,
      bank_account_holder: profile?.bank_account_holder || "",
      bank_routing_number: profile?.bank_routing_number || "",
      bank_account_number: profile?.bank_account_number || "",
    });

    return Response.json({ success: true, payout });
  } catch (error: any) {
    return Response.json({ error: error.message || "No se pudo solicitar la liquidación" }, { status: 500 });
  }
}