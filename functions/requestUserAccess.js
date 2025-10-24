import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';
import crypto from 'node:crypto';

/**
 * REQUEST USER ACCESS - Admin solicita acceso a perfil de usuario
 * Envía código de verificación al usuario
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const admin = await base44.auth.me();

    if (!admin || admin.role !== 'admin') {
      return Response.json({ error: 'Admin access required' }, { status: 403 });
    }

    const { 
      target_user_email, 
      verification_method, // 'sms' or 'email'
      reason 
    } = await req.json();

    if (!target_user_email || !verification_method) {
      return Response.json({ 
        error: 'Missing required fields: target_user_email, verification_method' 
      }, { status: 400 });
    }

    // Get target user
    const targetUsers = await base44.asServiceRole.entities.User.filter({ 
      email: target_user_email 
    });

    if (!targetUsers || targetUsers.length === 0) {
      return Response.json({ error: 'User not found' }, { status: 404 });
    }

    const targetUser = targetUsers[0];

    // Check if admin is superadmin (type 0)
    const admins = await base44.asServiceRole.entities.AdminUser.filter({ 
      email: admin.email 
    });
    const adminUser = admins[0];
    const isSuperAdmin = adminUser && adminUser.type === 0;

    // SuperAdmin doesn't need verification
    if (isSuperAdmin) {
      const sessionExpiry = new Date();
      sessionExpiry.setHours(sessionExpiry.getHours() + 1);

      const impersonation = await base44.asServiceRole.entities.AdminImpersonation.create({
        admin_email: admin.email,
        target_user_email: target_user_email,
        verification_method: 'none',
        status: 'verified',
        verified_at: new Date().toISOString(),
        session_expires_at: sessionExpiry.toISOString(),
        reason: reason || 'SuperAdmin access',
        actions_log: []
      });

      return Response.json({
        success: true,
        message: 'SuperAdmin access granted without verification',
        impersonation_id: impersonation.id,
        session_expires_at: sessionExpiry.toISOString()
      });
    }

    // Generate 6-digit verification code
    const code = crypto.randomInt(100000, 999999).toString();

    // Set expiry (10 minutes)
    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + 10);

    // Create impersonation request
    const impersonation = await base44.asServiceRole.entities.AdminImpersonation.create({
      admin_email: admin.email,
      target_user_email: target_user_email,
      verification_code: code,
      verification_method: verification_method,
      status: 'pending',
      expires_at: expiresAt.toISOString(),
      reason: reason || 'Admin access request',
      actions_log: []
    });

    // Send verification code
    if (verification_method === 'email') {
      await base44.asServiceRole.functions.invoke('sendEmail', {
        to: target_user_email,
        template_key: 'admin_access_verification',
        variables: {
          user_name: targetUser.full_name,
          admin_name: admin.full_name || admin.email,
          code: code,
          reason: reason || 'routine account review',
          expiry_minutes: '10'
        }
      });
    } else if (verification_method === 'sms') {
      if (!targetUser.phone) {
        return Response.json({ 
          error: 'User does not have a phone number registered' 
        }, { status: 400 });
      }

      await base44.asServiceRole.functions.invoke('sendSMS', {
        to: targetUser.phone,
        template_key: 'admin_access_verification',
        variables: {
          admin_name: admin.full_name || admin.email,
          code: code
        }
      });
    }

    // Notify admin
    await base44.asServiceRole.entities.Notification.create({
      user_email: admin.email,
      type: 'info',
      title: 'Verification Code Sent',
      message: `Verification code sent to ${targetUser.full_name} via ${verification_method}. Code expires in 10 minutes.`
    });

    return Response.json({
      success: true,
      message: `Verification code sent via ${verification_method}`,
      impersonation_id: impersonation.id,
      expires_at: expiresAt.toISOString(),
      target_user: {
        email: targetUser.email,
        full_name: targetUser.full_name,
        role: targetUser.role
      }
    });

  } catch (error) {
    console.error('Request user access error:', error);
    return Response.json({ 
      error: error.message 
    }, { status: 500 });
  }
});