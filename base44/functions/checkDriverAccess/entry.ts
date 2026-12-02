import { createClientFromRequest } from "npm:@base44/sdk@0.8.54";
import { getDriverAccess } from "../../shared/driverAccess.ts";

/** Returns the current driver's access status (subscription or day pass). */
export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e: any) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    let email = user.email;
    if (body.driver_email && user.role === "admin") email = body.driver_email;

    const access = await getDriverAccess(base44, email);
    return Response.json({ success: true, ...access });
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}