import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * END USER ACCESS - Terminar sesión de impersonation
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const admin = await base44.auth.me();

    if (!admin || admin.role !== 'admin') {
      return Response.json({ error: 'Admin access required' }, { status: 403 });
    }

    const { impersonation_id } = await req.json();

    if (!impersonation_id) {
      return Response.json({ error: 'Missing impersonation_id' }, { status: 400 });
    }

    // Get impersonation
    const impersonations = await base44.asServiceRole.entities.AdminImpersonation.filter({ 
      id: impersonation_id 
    });

    if (!impersonations || impersonations.length === 0) {
      return Response.json({ error: 'Impersonation not found' }, { status: 404 });
    }

    const impersonation = impersonations[0];

    if (impersonation.admin_email !== admin.email) {
      return Response.json({ error: 'Unauthorized' }, { status: 403 });
    }

    // End session
    await base44.asServiceRole.entities.AdminImpersonation.update(impersonation_id, {
      session_expires_at: new Date().toISOString()
    });

    // Notify user
    await base44.asServiceRole.entities.Notification.create({
      user_email: impersonation.target_user_email,
      type: 'info',
      title: 'Admin Access Ended',
      message: `Admin access to your account has been terminated.`
    });

    return Response.json({
      success: true,
      message: 'Access terminated'
    });

  } catch (error) {
    console.error('End user access error:', error);
    return Response.json({ 
      error: error.message 
    }, { status: 500 });
  }
});