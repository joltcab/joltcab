import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * DELETE ADMIN USER - Backend function to delete an admin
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

    const { id } = await req.json();

    if (!id) {
      return Response.json({ 
        success: false,
        error: 'Admin ID is required' 
      }, { status: 400 });
    }

    // Delete admin user using service role
    await base44.asServiceRole.entities.AdminUser.delete(id);

    return Response.json({ 
      success: true,
      message: 'Admin deleted successfully'
    });

  } catch (error) {
    console.error('❌ [DeleteAdminUser] Error:', error);
    return Response.json({ 
      success: false,
      error: error.message 
    }, { status: 500 });
  }
});