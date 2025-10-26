import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';
import crypto from 'node:crypto';

/**
 * SYNC ADMIN USER - Crea AdminUser desde User existente
 * Útil cuando un admin fue creado en User pero no en AdminUser
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    
    // Verificar que el usuario actual es admin
    const currentUser = await base44.auth.me();
    if (!currentUser || currentUser.role !== 'admin') {
      return Response.json({ error: 'Unauthorized - Admin only' }, { status: 401 });
    }

    const { admin_email, make_super_admin } = await req.json();

    if (!admin_email) {
      return Response.json({ 
        error: 'admin_email is required' 
      }, { status: 400 });
    }

    console.log(`🔄 [SyncAdminUser] Syncing ${admin_email}...`);

    // Verificar que el usuario existe en User
    const users = await base44.asServiceRole.entities.User.filter({
      email: admin_email
    });

    if (!users || users.length === 0) {
      return Response.json({
        error: 'User not found'
      }, { status: 404 });
    }

    const user = users[0];

    if (user.role !== 'admin') {
      return Response.json({
        error: 'User is not an admin'
      }, { status: 400 });
    }

    // Verificar si ya existe en AdminUser
    const existingAdmins = await base44.asServiceRole.entities.AdminUser.filter({
      email: admin_email
    });

    if (existingAdmins && existingAdmins.length > 0) {
      return Response.json({
        error: 'AdminUser already exists',
        admin: existingAdmins[0]
      }, { status: 400 });
    }

    // Buscar el rol de super_admin si es necesario
    let roleId = null;
    let adminRole = 'admin';
    let type = 1;

    if (make_super_admin) {
      const superAdminRoles = await base44.asServiceRole.entities.Role.filter({
        name: 'super_admin'
      });

      if (superAdminRoles && superAdminRoles.length > 0) {
        roleId = superAdminRoles[0].id;
        adminRole = 'super_admin';
        type = 0;
      }
    }

    // Crear username desde email
    const username = admin_email.split('@')[0];

    // Generar password temporal (el admin deberá cambiarlo)
    const tempPassword = crypto.randomBytes(16).toString('hex');
    const hashedPassword = crypto.createHash('md5').update(tempPassword).digest('hex');

    // Crear AdminUser
    const adminUser = await base44.asServiceRole.entities.AdminUser.create({
      username: username,
      email: admin_email,
      password: hashedPassword,
      first_name: user.full_name?.split(' ')[0] || username,
      last_name: user.full_name?.split(' ').slice(1).join(' ') || '',
      admin_role: adminRole,
      role_id: roleId,
      type: type,
      is_active: true,
      url_array: type === 0 ? [] : ['dashboard', 'users', 'providers', 'trips', 'settings']
    });

    console.log(`✅ [SyncAdminUser] AdminUser created for ${admin_email}`);

    return Response.json({
      success: true,
      message: `AdminUser created successfully${make_super_admin ? ' as Super Admin' : ''}`,
      admin: {
        email: adminUser.email,
        username: adminUser.username,
        admin_role: adminUser.admin_role,
        type: adminUser.type
      },
      temp_password: tempPassword,
      note: 'Save this temporary password and change it immediately'
    });

  } catch (error) {
    console.error('❌ [SyncAdminUser] Error:', error);
    return Response.json({
      error: error.message
    }, { status: 500 });
  }
});