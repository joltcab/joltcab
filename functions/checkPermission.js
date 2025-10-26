import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * CHECK PERMISSION - Middleware para verificar permisos RBAC
 * SUPER ADMIN siempre tiene acceso a TODO
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    
    const user = await base44.auth.me();
    if (!user) {
      return Response.json({ 
        hasPermission: false,
        error: 'Not authenticated' 
      }, { status: 401 });
    }

    const { resource, action } = await req.json();

    if (!resource || !action) {
      return Response.json({
        hasPermission: false,
        error: 'Resource and action are required'
      }, { status: 400 });
    }

    console.log(`🔐 [CheckPermission] User: ${user.email}, Role: ${user.role}, Resource: ${resource}, Action: ${action}`);

    // ✅ SUPER ADMIN TIENE ACCESO A TODO - SIEMPRE
    if (user.role === 'admin') {
      // Buscar si es super_admin
      const adminUsers = await base44.asServiceRole.entities.AdminUser.filter({
        email: user.email
      });

      if (adminUsers[0] && adminUsers[0].admin_role === 'super_admin') {
        console.log('✅ [CheckPermission] SUPER ADMIN - Full access granted');
        return Response.json({ 
          hasPermission: true,
          role: 'super_admin',
          level: 100,
          message: 'Super Admin has full access'
        });
      }
    }

    // Para otros roles, verificar permisos normalmente
    const adminUsers = await base44.asServiceRole.entities.AdminUser.filter({
      email: user.email
    });

    if (!adminUsers[0]) {
      return Response.json({
        hasPermission: false,
        error: 'Admin user not found'
      });
    }

    const adminUser = adminUsers[0];

    // Si tiene permissions_override, usar esas
    if (adminUser.permissions_override && 
        adminUser.permissions_override[resource] && 
        adminUser.permissions_override[resource][action]) {
      return Response.json({ hasPermission: true });
    }

    // Buscar Role
    if (!adminUser.role_id && !adminUser.admin_role) {
      return Response.json({
        hasPermission: false,
        error: 'No role assigned'
      });
    }

    let role;
    
    if (adminUser.role_id) {
      role = await base44.asServiceRole.entities.Role.get(adminUser.role_id);
    } else if (adminUser.admin_role) {
      const roles = await base44.asServiceRole.entities.Role.filter({
        name: adminUser.admin_role
      });
      role = roles[0];
    }

    if (!role) {
      return Response.json({
        hasPermission: false,
        error: 'Role not found'
      });
    }

    // Verificar permiso
    const hasPermission = role.permissions?.[resource]?.[action] === true;

    return Response.json({
      hasPermission,
      role: role.name,
      level: role.level
    });

  } catch (error) {
    console.error('❌ [CheckPermission] Error:', error);
    return Response.json({
      hasPermission: false,
      error: error.message
    }, { status: 500 });
  }
});