import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * Seed System Configuration
 * Populates default system settings
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    
    // Verify admin
    const user = await base44.auth.me();
    if (!user || user.role !== 'admin') {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const configs = [
      // Operational Settings
      {
        config_key: 'provider_timeout_seconds',
        config_value: '60',
        config_category: 'operational',
        data_type: 'number',
        is_public: true,
        description: 'Seconds to wait for driver response'
      },
      {
        config_key: 'default_search_radius_km',
        config_value: '10',
        config_category: 'operational',
        data_type: 'number',
        is_public: true,
        description: 'Default radius to search for drivers'
      },
      {
        config_key: 'provider_offline_after_minutes',
        config_value: '5',
        config_category: 'operational',
        data_type: 'number',
        is_public: false,
        description: 'Mark driver offline after X minutes of inactivity'
      },
      
      // Payment Settings
      {
        config_key: 'default_payment_gateway',
        config_value: 'stripe',
        config_category: 'payment',
        data_type: 'string',
        is_public: true,
        description: 'Default payment gateway (stripe/paypal)'
      },
      {
        config_key: 'provider_profit_percentage',
        config_value: '85',
        config_category: 'pricing',
        data_type: 'number',
        is_public: false,
        description: 'Provider profit percentage'
      },
      
      // App Info
      {
        config_key: 'admin_panel_name',
        config_value: 'JoltCab Admin',
        config_category: 'app_info',
        data_type: 'string',
        is_public: true,
        description: 'Admin panel name'
      },
      {
        config_key: 'app_name',
        config_value: 'JoltCab',
        config_category: 'app_info',
        data_type: 'string',
        is_public: true,
        description: 'Application name'
      },
      
      // Contact
      {
        config_key: 'admin_phone_number',
        config_value: '+14707484747',
        config_category: 'contact',
        data_type: 'string',
        is_public: true,
        description: 'Admin contact phone'
      },
      {
        config_key: 'admin_email',
        config_value: 'admin@joltcab.net',
        config_category: 'contact',
        data_type: 'string',
        is_public: true,
        description: 'Admin contact email'
      },
      {
        config_key: 'contact_email',
        config_value: 'support@joltcab.net',
        config_category: 'contact',
        data_type: 'string',
        is_public: true,
        description: 'Customer support email'
      },
      
      // Referral
      {
        config_key: 'referral_bonus_to_friend',
        config_value: '5',
        config_category: 'referral',
        data_type: 'number',
        is_public: true,
        description: 'Referral bonus for friend ($)'
      },
      {
        config_key: 'referral_bonus_to_self',
        config_value: '5',
        config_category: 'referral',
        data_type: 'number',
        is_public: true,
        description: 'Referral bonus for referrer ($)'
      },
      {
        config_key: 'referral_max_usage',
        config_value: '10',
        config_category: 'referral',
        data_type: 'number',
        is_public: false,
        description: 'Max times referral code can be used'
      }
    ];

    let created = 0;
    let updated = 0;

    for (const config of configs) {
      // Check if exists
      const existing = await base44.asServiceRole.entities.SystemConfiguration.filter({
        config_key: config.config_key
      });

      if (existing.length > 0) {
        // Update
        await base44.asServiceRole.entities.SystemConfiguration.update(existing[0].id, config);
        updated++;
      } else {
        // Create
        await base44.asServiceRole.entities.SystemConfiguration.create(config);
        created++;
      }
    }

    return Response.json({
      success: true,
      message: 'System configuration seeded successfully',
      stats: {
        created,
        updated,
        total: configs.length
      }
    });

  } catch (error) {
    console.error('Seed system config error:', error);
    return Response.json({
      error: error.message
    }, { status: 500 });
  }
});