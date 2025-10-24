import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';
import crypto from 'node:crypto';

/**
 * Admin login tradicional (email/username + password)
 */
Deno.serve(async (req) => {
  try {
    const { username, password } = await req.json();

    if (!username || !password) {
      return Response.json({ error: 'Username and password required' }, { status: 400 });
    }

    const base44 = createClientFromRequest(req);

    // Hash password (MD5 for compatibility)
    const hash = crypto.createHash('md5').update(password).digest('hex');

    // Find admin by username or email
    const admins = await base44.asServiceRole.entities.AdminUser.filter({
      $or: [
        { username: username },
        { email: username }
      ]
    });

    if (!admins || admins.length === 0) {
      return Response.json({ 
        success: false, 
        error: 'Email or username not registered' 
      }, { status: 401 });
    }

    const admin = admins[0];

    // Verify password
    if (admin.password !== hash) {
      return Response.json({ 
        success: false, 
        error: 'Wrong password' 
      }, { status: 401 });
    }

    // Check if admin is active
    if (!admin.is_active) {
      return Response.json({ 
        success: false, 
        error: 'Account suspended. Contact support.' 
      }, { status: 403 });
    }

    // Update last login
    await base44.asServiceRole.entities.AdminUser.update(admin.id, {
      last_login: new Date().toISOString()
    });

    return Response.json({ 
      success: true, 
      admin: {
        id: admin.id,
        username: admin.username,
        email: admin.email,
        type: admin.type,
        url_array: admin.url_array,
        first_name: admin.first_name,
        last_name: admin.last_name,
        avatar: admin.avatar
      }
    });

  } catch (error) {
    console.error('Admin login error:', error);
    return Response.json({ 
      success: false,
      error: error.message 
    }, { status: 500 });
  }
});