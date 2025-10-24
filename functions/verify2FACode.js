import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * VERIFY 2FA CODE - Valida código de verificación
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { email, code } = await req.json();

    if (!email || !code) {
      return Response.json({ error: 'Email and code required' }, { status: 400 });
    }

    // Get user
    const users = await base44.asServiceRole.entities.User.filter({ email });
    if (!users || users.length === 0) {
      return Response.json({ error: 'User not found' }, { status: 404 });
    }

    const user = users[0];

    // Check if code matches
    if (user.two_factor_code !== code) {
      return Response.json({ 
        success: false,
        error: 'Invalid verification code' 
      }, { status: 400 });
    }

    // Check if code expired
    if (user.two_factor_code_expiry) {
      const expiry = new Date(user.two_factor_code_expiry);
      if (expiry < new Date()) {
        return Response.json({ 
          success: false,
          error: 'Verification code expired. Please request a new one.' 
        }, { status: 400 });
      }
    }

    // Clear code and update last login
    await base44.asServiceRole.entities.User.update(user.id, {
      two_factor_code: null,
      two_factor_code_expiry: null,
      last_login: new Date().toISOString()
    });

    return Response.json({ 
      success: true,
      message: 'Verification successful',
      user: {
        id: user.id,
        email: user.email,
        full_name: user.full_name,
        role: user.role,
        status: user.status
      }
    });

  } catch (error) {
    console.error('Verify 2FA code error:', error);
    return Response.json({ 
      success: false,
      error: error.message 
    }, { status: 500 });
  }
});