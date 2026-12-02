import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { sweepPendingAccessPurchases } from "../../shared/accessGrant.ts";

/**
 * SWEEP ACCESS PURCHASES
 * Reliable grant path (payment event / manual). Grants only purchases that the
 * payment provider confirms as paid; idempotent, so repeated runs change nothing.
 */
export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e: any) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
    if (user.role !== "admin") return Response.json({ error: "Forbidden" }, { status: 403 });

    const result = await sweepPendingAccessPurchases(base44);
    return Response.json({ success: true, ...result });
  } catch (error: any) {
    return Response.json({ error: error.message || "No se pudo revisar las compras" }, { status: 500 });
  }
}