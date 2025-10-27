import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';
import crypto from 'node:crypto';

/**
 * CREATE ADMIN USER - Backend function to create admin with hashed password
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    
    // Verify admin permission
    const user = await base44.auth.me();
    if (!user || user.role !== 'admin') {
      return Response.json({ error: 'Unauthorized - Admin only' }, { status: 401 });
    }

    const data = await req.json();
    const { username, email, password, first_name, last_name, type, is_active, url_array } = data;

    // Validations
    if (!username || !email || !password) {
      return Response.json({ 
        success: false,
        error: 'Username, email and password are required' 
      }, { status: 400 });
    }

    // Hash password with MD5 (for compatibility with existing system)
    const hashedPassword = crypto.createHash('md5').update(password).digest('hex');

    // Create admin user
    const adminUser = await base44.asServiceRole.entities.AdminUser.create({
      username,
      email,
      password: hashedPassword,
      first_name: first_name || '',
      last_name: last_name || '',
      type: type !== undefined ? type : 1,
      is_active: is_active !== undefined ? is_active : true,
      url_array: url_array || [],
    });

    return Response.json({ 
      success: true,
      admin: adminUser
    });

  } catch (error) {
    console.error('❌ [CreateAdminUser] Error:', error);
    return Response.json({ 
      success: false,
      error: error.message 
    }, { status: 500 });
  }
});