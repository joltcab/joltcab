import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'corporate' && user.role !== 'admin') {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }

    const users = await base44.asServiceRole.entities.User.filter({ role: 'user' }, '-created_date', 500);
    const members = await base44.asServiceRole.entities.CorporateMember.filter({ corporate_email: user.email });

    return Response.json({
      success: true,
      users: users.map(u => ({
        id: u.id,
        unique_id: u.id.slice(-6).toUpperCase(),
        full_name: u.full_name || '',
        email: u.email || '',
        phone: u.phone || '',
        city: u.city || '',
        profile_image: u.profile_image || '',
        device_type: u.device_type || '',
        app_version: u.app_version || '',
        user_status: u.status || 'pending',
        created_date: u.created_date
      })),
      members: members.map(m => ({
        id: m.id,
        user_email: m.user_email,
        status: m.status
      }))
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});