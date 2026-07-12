import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    const { full_name, phone, bio, country, commission_rate } = body;

    if (!full_name) {
      return Response.json({ error: 'Nombre completo es obligatorio' }, { status: 400 });
    }

    // Check if already a representative
    const existing = await base44.asServiceRole.entities.PlatformRep.filter({ user_email: user.email });
    if (existing && existing.length > 0) {
      return Response.json({
        error: 'Ya estás registrado como representante',
        rep_code: existing[0].rep_code,
        rep_id: existing[0].id
      }, { status: 409 });
    }

    // Generate unique rep code
    const rep_code = 'REP-' + Date.now().toString(36).toUpperCase().slice(-6) + Math.random().toString(36).substring(2, 5).toUpperCase();

    const rep = await base44.asServiceRole.entities.PlatformRep.create({
      user_email: user.email,
      rep_code,
      full_name,
      phone: phone || '',
      bio: bio || '',
      country: country || '',
      commission_rate: commission_rate || 0.01,
      status: 'pending_verification',
      verification_status: 'not_submitted',
      total_earned: 0,
      available_balance: 0,
      total_referrals: 0,
      active_referrals: 0
    });

    return Response.json({
      success: true,
      rep_id: rep.id,
      rep_code
    });
  } catch (error) {
    console.error('registerRepresentative error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});