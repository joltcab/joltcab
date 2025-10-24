import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * GENERATE 2FA CODE - Genera y envía código de verificación
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { email, method } = await req.json();

    if (!email) {
      return Response.json({ error: 'Email required' }, { status: 400 });
    }

    // Get user
    const users = await base44.asServiceRole.entities.User.filter({ email });
    if (!users || users.length === 0) {
      return Response.json({ error: 'User not found' }, { status: 404 });
    }

    const user = users[0];

    // Don't require 2FA for superadmin
    const adminUsers = await base44.asServiceRole.entities.AdminUser.filter({ email });
    if (adminUsers && adminUsers[0] && adminUsers[0].type === 0) {
      return Response.json({ 
        success: true, 
        message: 'SuperAdmin - no 2FA required',
        bypass: true 
      });
    }

    // Generate 6-digit code
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Update user with code
    await base44.asServiceRole.entities.User.update(user.id, {
      two_factor_code: code,
      two_factor_code_expiry: expiry.toISOString(),
      two_factor_method: method || user.two_factor_method || 'email'
    });

    // Send code based on method
    const preferredMethod = method || user.two_factor_method || 'email';

    if (preferredMethod === 'sms' && user.phone) {
      // Send SMS
      try {
        await base44.asServiceRole.functions.invoke('sendSMS', {
          to: user.phone,
          template_key: 'phone_verification',
          variables: {
            user_name: user.full_name || 'User',
            code: code
          }
        });
      } catch (smsError) {
        console.error('SMS error, falling back to email:', smsError);
        // Fallback to email
        await base44.asServiceRole.functions.invoke('sendEmail', {
          to: email,
          template_key: 'email_verification',
          variables: {
            user_name: user.full_name || 'User',
            code: code
          }
        });
      }
    } else {
      // Send Email
      await base44.asServiceRole.functions.invoke('sendEmail', {
        to: email,
        template_key: 'email_verification',
        variables: {
          user_name: user.full_name || 'User',
          code: code
        }
      });
    }

    return Response.json({ 
      success: true, 
      message: `Verification code sent via ${preferredMethod}`,
      method: preferredMethod,
      expires_in: '10 minutes'
    });

  } catch (error) {
    console.error('Generate 2FA code error:', error);
    return Response.json({ 
      success: false,
      error: error.message 
    }, { status: 500 });
  }
});