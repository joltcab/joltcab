import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * SEED ROLES - Inicializa los 8 roles del sistema RBAC
 * SUPER ADMIN tiene TODOS los permisos en TODOS los recursos
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    
    // Verificar que solo admin puede ejecutar esto
    const user = await base44.auth.me();
    if (!user || user.role !== 'admin') {
      return Response.json({ error: 'Unauthorized - Admin only' }, { status: 401 });
    }

    console.log('🌱 [SeedRoles] Iniciando seed de roles...');

    const roles = [
      {
        name: "super_admin",
        display_name: "Super Administrator",
        description: "Acceso COMPLETO y TOTAL al sistema con TODOS los permisos en TODOS los recursos",
        level: 100,
        permissions: {
          dashboard: { read: true, create: true, update: true, delete: true, export: true, approve: true },
          users: { create: true, read: true, update: true, delete: true, export: true, approve: true },
          providers: { create: true, read: true, update: true, delete: true, approve: true, export: true },
          trips: { create: true, read: true, update: true, delete: true, export: true, approve: true },
          payments: { create: true, read: true, update: true, delete: true, export: true, approve: true },
          settings: { read: true, update: true, create: true, delete: true, export: true, approve: true },
          reports: { read: true, export: true, create: true, update: true, delete: true, approve: true },
          notifications: { create: true, read: true, update: true, delete: true, export: true, approve: true },
          promo_codes: { create: true, read: true, update: true, delete: true, export: true, approve: true },
          reviews: { read: true, update: true, delete: true, create: true, export: true, approve: true },
          support_tickets: { create: true, read: true, update: true, delete: true, export: true, approve: true },
          tasks: { create: true, read: true, update: true, delete: true, export: true, approve: true },
          analytics: { read: true, export: true, create: true, update: true, delete: true, approve: true },
          countries: { create: true, read: true, update: true, delete: true, export: true, approve: true },
          cities: { create: true, read: true, update: true, delete: true, export: true, approve: true },
          vehicles: { create: true, read: true, update: true, delete: true, export: true, approve: true },
          documents: { read: true, approve: true, delete: true, create: true, update: true, export: true },
          dispatchers: { create: true, read: true, update: true, delete: true, export: true, approve: true },
          corporate: { create: true, read: true, update: true, delete: true, export: true, approve: true },
          hotels: { create: true, read: true, update: true, delete: true, export: true, approve: true },
          partners: { create: true, read: true, update: true, delete: true, export: true, approve: true },
          roles: { create: true, read: true, update: true, delete: true, export: true, approve: true },
          admins: { create: true, read: true, update: true, delete: true, export: true, approve: true },
          content: { create: true, read: true, update: true, delete: true, export: true, approve: true },
          appearance: { create: true, read: true, update: true, delete: true, export: true, approve: true },
          integrations: { create: true, read: true, update: true, delete: true, export: true, approve: true },
          zones: { create: true, read: true, update: true, delete: true, export: true, approve: true },
          pricing: { create: true, read: true, update: true, delete: true, export: true, approve: true },
          service_types: { create: true, read: true, update: true, delete: true, export: true, approve: true },
        }
      },
      {
        name: "admin",
        display_name: "Administrator",
        description: "Acceso administrativo general con la mayoría de permisos",
        level: 80,
        permissions: {
          dashboard: { read: true },
          users: { read: true, update: true, export: true },
          providers: { read: true, update: true, approve: true, export: true },
          trips: { read: true, export: true },
          payments: { read: true, export: true },
          settings: { read: true },
          reports: { read: true, export: true },
          notifications: { create: true, read: true, update: true, delete: true },
          promo_codes: { create: true, read: true, update: true, delete: true },
          reviews: { read: true, update: true },
          support_tickets: { read: true, update: true },
          tasks: { read: true, update: true },
          analytics: { read: true, export: true },
          countries: { read: true },
          cities: { read: true },
          vehicles: { read: true },
          documents: { read: true, approve: true },
          dispatchers: { read: true, update: true },
          corporate: { read: true, update: true },
          hotels: { read: true, update: true },
        }
      },
      {
        name: "operations_manager",
        display_name: "Operations Manager",
        description: "Gestión de operaciones diarias",
        level: 70,
        permissions: {
          dashboard: { read: true },
          users: { read: true, update: true },
          providers: { read: true, update: true, approve: true },
          trips: { read: true, update: true, export: true },
          payments: { read: true },
          reports: { read: true, export: true },
          notifications: { create: true, read: true },
          promo_codes: { create: true, read: true, update: true, delete: true },
          reviews: { read: true },
          support_tickets: { read: true },
          analytics: { read: true },
          countries: { read: true },
          cities: { create: true, read: true, update: true },
          vehicles: { read: true, update: true },
          documents: { read: true },
          dispatchers: { read: true },
          corporate: { read: true },
          hotels: { read: true },
        }
      },
      {
        name: "finance_manager",
        display_name: "Finance Manager",
        description: "Gestión de pagos y reportes financieros",
        level: 65,
        permissions: {
          dashboard: { read: true },
          users: { read: true },
          providers: { read: true },
          trips: { read: true },
          payments: { create: true, read: true, update: true, export: true },
          reports: { read: true, export: true },
          analytics: { read: true, export: true },
          promo_codes: { read: true }
        }
      },
      {
        name: "support_manager",
        display_name: "Support Manager",
        description: "Gestión de soporte al cliente y tickets",
        level: 60,
        permissions: {
          dashboard: { read: true },
          users: { read: true, update: true },
          providers: { read: true, update: true },
          trips: { read: true },
          reports: { read: true },
          notifications: { create: true, read: true },
          reviews: { read: true, update: true, delete: true },
          support_tickets: { create: true, read: true, update: true, delete: true },
          tasks: { create: true, read: true, update: true, delete: true }
        }
      },
      {
        name: "support_agent",
        display_name: "Support Agent",
        description: "Manejo de tickets de soporte al cliente",
        level: 40,
        permissions: {
          dashboard: { read: true },
          users: { read: true },
          providers: { read: true },
          trips: { read: true },
          reviews: { read: true },
          support_tickets: { create: true, read: true, update: true },
          tasks: { read: true, update: true }
        }
      },
      {
        name: "analyst",
        display_name: "Data Analyst",
        description: "Visualización de reportes y analytics",
        level: 30,
        permissions: {
          dashboard: { read: true },
          users: { read: true, export: true },
          providers: { read: true, export: true },
          trips: { read: true, export: true },
          payments: { read: true, export: true },
          reports: { read: true, export: true },
          analytics: { read: true, export: true },
          reviews: { read: true },
          support_tickets: { read: true }
        }
      },
      {
        name: "moderator",
        display_name: "Content Moderator",
        description: "Revisión y moderación de contenido",
        level: 20,
        permissions: {
          dashboard: { read: true },
          users: { read: true },
          providers: { read: true },
          reviews: { read: true, update: true, delete: true },
          documents: { read: true, approve: true }
        }
      }
    ];

    const created = [];
    
    for (const roleData of roles) {
      try {
        const existing = await base44.asServiceRole.entities.Role.filter({
          name: roleData.name
        });

        if (existing[0]) {
          console.log(`⏭️  Role ${roleData.name} already exists, updating...`);
          const updated = await base44.asServiceRole.entities.Role.update(
            existing[0].id,
            roleData
          );
          created.push(updated);
        } else {
          console.log(`➕ Creating role ${roleData.name}...`);
          const newRole = await base44.asServiceRole.entities.Role.create(roleData);
          created.push(newRole);
        }
      } catch (error) {
        console.error(`❌ Error creating role ${roleData.name}:`, error);
      }
    }

    console.log(`✅ [SeedRoles] Created/updated ${created.length} roles`);

    return Response.json({
      success: true,
      message: `Successfully created/updated ${created.length} roles`,
      roles: created.map(r => ({ 
        name: r.name, 
        level: r.level,
        permissions_count: Object.keys(r.permissions || {}).length 
      }))
    });

  } catch (error) {
    console.error('❌ [SeedRoles] Error:', error);
    return Response.json({
      error: error.message
    }, { status: 500 });
  }
});