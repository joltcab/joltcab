import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';
import crypto from 'node:crypto';

/**
 * Admin reset password with token
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { token, admin_id, new_password } = await req.json();

    if (!token || !admin_id || !new_password) {
      return Response.json({ error: 'Token, admin_id and new_password required' }, { status: 400 });
    }

    // Find admin
    const admin = await base44.asServiceRole.entities.AdminUser.get(admin_id);

    if (!admin) {
      return Response.json({ 
        success: false, 
        error: 'Admin not found' 
      }, { status: 404 });
    }

    // Verify token
    if (admin.reset_token !== token) {
      return Response.json({ 
        success: false, 
        error: 'Invalid or expired reset token' 
      }, { status: 401 });
    }

    // Check token expiry
    if (admin.reset_token_expiry && new Date(admin.reset_token_expiry) < new Date()) {
      return Response.json({ 
        success: false, 
        error: 'Reset token has expired. Please request a new one.' 
      }, { status: 401 });
    }

    // Hash new password
    const hash = crypto.createHash('md5').update(new_password).digest('hex');

    // Update password and clear token
    await base44.asServiceRole.entities.AdminUser.update(admin_id, {
      password: hash,
      reset_token: null,
      reset_token_expiry: null
    });

    return Response.json({ 
      success: true, 
      message: 'Password updated successfully' 
    });

  } catch (error) {
    console.error('Admin reset password error:', error);
    return Response.json({ 
      success: false,
      error: error.message 
    }, { status: 500 });
  }
});