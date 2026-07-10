import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';
import crypto from 'node:crypto';

/**
 * UPDATE ADMIN USER - Backend function to update admin with optional password change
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
    const { id, username, email, password, first_name, last_name, type, is_active, url_array } = data;

    if (!id) {
      return Response.json({ 
        success: false,
        error: 'Admin ID is required' 
      }, { status: 400 });
    }

    // Build update object
    const updateData = {
      username,
      email,
      first_name,
      last_name,
      type,
      is_active,
      url_array
    };

    // Only hash and update password if provided
    if (password && password.trim() !== '') {
      updateData.password = crypto.createHash('md5').update(password).digest('hex');
    }

    // Update admin user
    const adminUser = await base44.asServiceRole.entities.AdminUser.update(id, updateData);

    return Response.json({ 
      success: true,
      admin: adminUser
    });

  } catch (error) {
    console.error('❌ [UpdateAdminUser] Error:', error);
    return Response.json({ 
      success: false,
      error: error.message 
    }, { status: 500 });
  }
});