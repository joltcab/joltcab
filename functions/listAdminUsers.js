import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * LIST ADMIN USERS - Backend function to list all admin users
 * Only accessible by admins
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    
    // Verify admin permission
    const user = await base44.auth.me();
    if (!user || user.role !== 'admin') {
      return Response.json({ error: 'Unauthorized - Admin only' }, { status: 401 });
    }

    // List all admin users using service role
    const admins = await base44.asServiceRole.entities.AdminUser.list('-created_date');

    return Response.json({ 
      success: true,
      admins: admins || []
    });

  } catch (error) {
    console.error('❌ [ListAdminUsers] Error:', error);
    return Response.json({ 
      success: false,
      error: error.message 
    }, { status: 500 });
  }
});