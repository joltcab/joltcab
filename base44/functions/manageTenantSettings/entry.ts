import { createClientFromRequest } from 'npm:@base44/sdk@0.8.38';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'tenant_admin') {
      return Response.json({ error: 'Forbidden — tenant_admin role required' }, { status: 403 });
    }
    if (!user.tenant_id) {
      return Response.json({ error: 'No tenant associated with this account' }, { status: 400 });
    }

    const body = await req.json().catch(() => ({}));

    // GET — return current tenant data
    if (body.action === 'get' || !body.data) {
      const tenant = await base44.asServiceRole.entities.Tenant.get(user.tenant_id);
      return Response.json({ tenant });
    }

    // UPDATE — patch allowed fields only
    if (body.action === 'update' || body.data) {
      const allowedFields = [
        'name', 'legal_name', 'tax_id', 'logo_url', 'brand_primary_color',
        'contact_email', 'contact_phone', 'address', 'country', 'timezone',
        'default_currency', 'subdomain', 'custom_domain'
      ];

      const updateData = {};
      for (const field of allowedFields) {
        if (body.data[field] !== undefined) {
          updateData[field] = body.data[field];
        }
      }

      if (Object.keys(updateData).length === 0) {
        return Response.json({ error: 'No valid fields to update' }, { status: 400 });
      }

      const updated = await base44.asServiceRole.entities.Tenant.update(user.tenant_id, updateData);
      return Response.json({ tenant: updated });
    }

    return Response.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    console.error('manageTenantSettings error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});