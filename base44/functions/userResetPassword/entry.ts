import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';
import crypto from 'node:crypto';

/**
 * User reset password with token
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { email, token, new_password } = await req.json();

    if (!email || !token || !new_password) {
      return Response.json({ error: 'Email, token and new_password required' }, { status: 400 });
    }

    // Find verification data
    const verificationData = await base44.asServiceRole.entities.VerificationData.filter({
      user_email: email
    });

    if (!verificationData || verificationData.length === 0) {
      return Response.json({ 
        success: false, 
        error: 'Invalid or expired reset token' 
      }, { status: 401 });
    }

    const vData = verificationData[0];

    // Verify token
    if (vData.reset_token !== token) {
      return Response.json({ 
        success: false, 
        error: 'Invalid or expired reset token' 
      }, { status: 401 });
    }

    // Check token expiry
    if (vData.reset_token_expiry && new Date(vData.reset_token_expiry) < new Date()) {
      return Response.json({ 
        success: false, 
        error: 'Reset token has expired. Please request a new one.' 
      }, { status: 401 });
    }

    // Hash new password
    const hash = crypto.createHash('md5').update(new_password).digest('hex');

    // Find user
    const users = await base44.asServiceRole.entities.User.filter({ email });
    if (!users || users.length === 0) {
      return Response.json({ 
        success: false, 
        error: 'User not found' 
      }, { status: 404 });
    }

    // Update password in User entity
    await base44.asServiceRole.entities.User.update(users[0].id, {
      password: hash
    });

    // Clear reset token
    await base44.asServiceRole.entities.VerificationData.update(vData.id, {
      reset_token: null,
      reset_token_expiry: null
    });

    return Response.json({ 
      success: true, 
      message: 'Password updated successfully' 
    });

  } catch (error) {
    console.error('User reset password error:', error);
    return Response.json({ 
      success: false,
      error: error.message 
    }, { status: 500 });
  }
});