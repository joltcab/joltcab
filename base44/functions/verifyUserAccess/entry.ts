import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * VERIFY USER ACCESS - Verificar código y otorgar acceso al admin
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const admin = await base44.auth.me();

    if (!admin || admin.role !== 'admin') {
      return Response.json({ error: 'Admin access required' }, { status: 403 });
    }

    const { impersonation_id, code } = await req.json();

    if (!impersonation_id || !code) {
      return Response.json({ 
        error: 'Missing required fields: impersonation_id, code' 
      }, { status: 400 });
    }

    // Get impersonation request
    const impersonations = await base44.asServiceRole.entities.AdminImpersonation.filter({ 
      id: impersonation_id 
    });

    if (!impersonations || impersonations.length === 0) {
      return Response.json({ error: 'Impersonation request not found' }, { status: 404 });
    }

    const impersonation = impersonations[0];

    // Check if admin matches
    if (impersonation.admin_email !== admin.email) {
      return Response.json({ error: 'Unauthorized' }, { status: 403 });
    }

    // Check if already verified or expired
    if (impersonation.status === 'verified') {
      // Check if session still valid
      if (new Date(impersonation.session_expires_at) > new Date()) {
        return Response.json({
          success: true,
          message: 'Already verified',
          session_expires_at: impersonation.session_expires_at,
          target_user_email: impersonation.target_user_email
        });
      } else {
        return Response.json({ error: 'Session expired' }, { status: 401 });
      }
    }

    if (impersonation.status === 'expired') {
      return Response.json({ error: 'Verification code expired' }, { status: 401 });
    }

    // Check expiry
    if (new Date(impersonation.expires_at) < new Date()) {
      await base44.asServiceRole.entities.AdminImpersonation.update(impersonation_id, {
        status: 'expired'
      });
      return Response.json({ error: 'Verification code expired' }, { status: 401 });
    }

    // Verify code
    if (impersonation.verification_code !== code) {
      return Response.json({ error: 'Invalid verification code' }, { status: 401 });
    }

    // Grant access - session valid for 1 hour
    const sessionExpiry = new Date();
    sessionExpiry.setHours(sessionExpiry.getHours() + 1);

    await base44.asServiceRole.entities.AdminImpersonation.update(impersonation_id, {
      status: 'verified',
      verified_at: new Date().toISOString(),
      session_expires_at: sessionExpiry.toISOString()
    });

    // Get target user details
    const targetUsers = await base44.asServiceRole.entities.User.filter({ 
      email: impersonation.target_user_email 
    });
    const targetUser = targetUsers[0];

    // Notify admin
    await base44.asServiceRole.entities.Notification.create({
      user_email: admin.email,
      type: 'info',
      title: 'Access Granted',
      message: `You now have access to ${targetUser.full_name}'s account for 1 hour.`
    });

    // Notify user
    await base44.asServiceRole.entities.Notification.create({
      user_email: impersonation.target_user_email,
      type: 'alert',
      title: 'Admin Access Authorized',
      message: `Admin ${admin.full_name || admin.email} has been granted access to your account for support purposes.`
    });

    return Response.json({
      success: true,
      message: 'Access granted',
      session_expires_at: sessionExpiry.toISOString(),
      target_user: {
        email: targetUser.email,
        full_name: targetUser.full_name,
        role: targetUser.role,
        phone: targetUser.phone
      }
    });

  } catch (error) {
    console.error('Verify user access error:', error);
    return Response.json({ 
      error: error.message 
    }, { status: 500 });
  }
});