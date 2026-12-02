import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { sweepPendingAccessPurchases } from "../../shared/accessGrant.ts";

/**
 * CONFIRM ACCESS PAYMENT
 * Called by the driver after returning from checkout. Verifies every pending
 * purchase of this driver with Base44 Payments and grants only the paid ones.
 */
export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e: any) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const result = await sweepPendingAccessPurchases(base44, user.email);
    return Response.json({ success: true, ...result });
  } catch (error: any) {
    return Response.json({ error: error.message || "No se pudo confirmar el pago" }, { status: 500 });
  }
}