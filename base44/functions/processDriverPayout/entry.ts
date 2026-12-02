import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

/**
 * PROCESS DRIVER PAYOUT (admin only)
 * Marks a payout as processing, paid or rejected. Paying marks exactly the
 * earnings captured in the payout as paid, so nothing is paid twice.
 */
export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e: any) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
    if (user.role !== "admin") return Response.json({ error: "Forbidden" }, { status: 403 });

    const { payout_id, action, reference, notes } = await req.json().catch(() => ({}));
    if (!payout_id) return Response.json({ error: "payout_id es requerido" }, { status: 400 });
    if (!["paid", "processing", "rejected"].includes(action)) {
      return Response.json({ error: "Acción inválida" }, { status: 400 });
    }

    const sr = base44.asServiceRole.entities;
    const payout = await sr.DriverPayout
      .get(payout_id)
      .catch((e: any) => (e.status === 404 ? null : Promise.reject(e)));
    if (!payout) return Response.json({ error: "Liquidación no encontrada" }, { status: 404 });
    if (payout.status === "paid") {
      return Response.json({ error: "Esta liquidación ya fue pagada." }, { status: 400 });
    }

    const now = new Date().toISOString();
    const ref = reference || payout.reference || `PAYOUT-${payout.id}`;

    if (action === "paid") {
      const ids = payout.earning_ids || [];
      if (ids.length > 0) {
        await sr.DriverEarning.updateMany(
          { id: { $in: ids }, payment_status: "pending" },
          { $set: { payment_status: "paid", paid_at: now, payment_method: "bank_transfer", payment_reference: ref } }
        );
      }
      const updated = await sr.DriverPayout.update(payout.id, {
        status: "paid",
        paid_at: now,
        reference: ref,
        notes: notes || payout.notes || "",
      });
      return Response.json({ success: true, payout: updated });
    }

    const updated = await sr.DriverPayout.update(payout.id, {
      status: action,
      reference: reference || payout.reference || "",
      notes: notes || payout.notes || "",
    });
    return Response.json({ success: true, payout: updated });
  } catch (error: any) {
    return Response.json({ error: error.message || "No se pudo actualizar la liquidación" }, { status: 500 });
  }
}