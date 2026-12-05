import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';
import crypto from 'node:crypto';

/**
 * User forgot password - sends reset link via email
 * Works for: passenger, driver, corporate, hotel, dispatcher, partner
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { email, role } = await req.json();

    if (!email) {
      return Response.json({ error: 'Email required' }, { status: 400 });
    }

    // Find user by email
    const users = await base44.asServiceRole.entities.User.filter({ email });

    if (!users || users.length === 0) {
      return Response.json({ 
        success: false, 
        error: 'Email not registered' 
      }, { status: 404 });
    }

    const user = users[0];

    // Generate reset token
    const token = crypto.randomBytes(32).toString('hex');
    const tokenExpiry = new Date(Date.now() + 3600000).toISOString(); // 1 hour

    // Save token in VerificationData
    const verificationData = await base44.asServiceRole.entities.VerificationData.filter({
      user_email: email
    });

    if (verificationData && verificationData[0]) {
      // Update existing
      await base44.asServiceRole.entities.VerificationData.update(verificationData[0].id, {
        reset_token: token,
        reset_token_expiry: tokenExpiry
      });
    } else {
      // Create new
      await base44.asServiceRole.entities.VerificationData.create({
        user_email: email,
        reset_token: token,
        reset_token_expiry: tokenExpiry
      });
    }

    // Send email
    const resetLink = `${Deno.env.get('APP_URL') || 'https://joltcab.net'}/resetpassword?token=${token}&email=${email}`;
    
    await base44.asServiceRole.functions.invoke('sendEmail', {
      to: email,
      subject: 'Reset Your Password - JoltCab',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #15B46A 0%, #0F9456 100%); padding: 30px; text-align: center;">
            <h1 style="color: white; margin: 0;">🔐 Password Reset</h1>
          </div>
          <div style="background: white; padding: 30px; border: 1px solid #ddd;">
            <p style="font-size: 16px; color: #333;">Hi ${user.full_name || 'there'},</p>
            <p style="color: #666;">You requested to reset your password. Click the button below to proceed:</p>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${resetLink}" style="background: #15B46A; color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; display: inline-block; font-weight: bold;">
                Reset Password
              </a>
            </div>

            <p style="color: #666; font-size: 14px;">This link will expire in 1 hour.</p>
            <p style="color: #666; font-size: 14px;">If you didn't request this, please ignore this email.</p>
            
            <p style="color: #999; font-size: 12px; margin-top: 30px; border-top: 1px solid #ddd; padding-top: 20px;">
              JoltCab - ${role ? role.charAt(0).toUpperCase() + role.slice(1) : 'User'} Account<br>
              Time: ${new Date().toLocaleString()}
            </p>
          </div>
        </div>
      `
    });

    return Response.json({ 
      success: true, 
      message: 'Password reset link sent to your email' 
    });

  } catch (error) {
    console.error('User forgot password error:', error);
    return Response.json({ 
      success: false,
      error: error.message 
    }, { status: 500 });
  }
});