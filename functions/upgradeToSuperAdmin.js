import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * UPGRADE TO SUPER ADMIN - Actualiza un admin existente a super_admin
 * Solo puede ser ejecutado por un admin actual
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    
    // Verificar que el usuario actual es admin
    const user = await base44.auth.me();
    if (!user || user.role !== 'admin') {
      return Response.json({ error: 'Unauthorized - Admin only' }, { status: 401 });
    }

    const { admin_email } = await req.json();

    if (!admin_email) {
      return Response.json({ 
        error: 'admin_email is required' 
      }, { status: 400 });
    }

    console.log(`🔄 [UpgradeToSuperAdmin] Upgrading ${admin_email} to super_admin...`);

    // Buscar el rol de super_admin
    const superAdminRoles = await base44.asServiceRole.entities.Role.filter({
      name: 'super_admin'
    });

    if (!superAdminRoles || superAdminRoles.length === 0) {
      return Response.json({
        error: 'Super Admin role not found. Please run seedRoles first.'
      }, { status: 404 });
    }

    const superAdminRole = superAdminRoles[0];

    // Buscar el AdminUser
    const admins = await base44.asServiceRole.entities.AdminUser.filter({
      email: admin_email
    });

    if (!admins || admins.length === 0) {
      return Response.json({
        error: 'Admin user not found'
      }, { status: 404 });
    }

    const adminUser = admins[0];

    // Actualizar a super_admin
    const updated = await base44.asServiceRole.entities.AdminUser.update(adminUser.id, {
      admin_role: 'super_admin',
      role_id: superAdminRole.id,
      type: 0, // Super Admin type
      url_array: [] // Super admin no necesita url_array, tiene acceso a todo
    });

    console.log(`✅ [UpgradeToSuperAdmin] ${admin_email} is now a Super Admin`);

    return Response.json({
      success: true,
      message: `${admin_email} has been upgraded to Super Admin`,
      admin: {
        email: updated.email,
        admin_role: updated.admin_role,
        type: updated.type,
        role_id: updated.role_id
      }
    });

  } catch (error) {
    console.error('❌ [UpgradeToSuperAdmin] Error:', error);
    return Response.json({
      error: error.message
    }, { status: 500 });
  }
});