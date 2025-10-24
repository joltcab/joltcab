import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * Seed initial system configuration values
 * Run this once after creating SystemConfiguration entity
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    
    // Verify admin
    const user = await base44.auth.me();
    if (!user || user.role !== 'admin') {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // System Configuration Data
    const systemConfigs = [
      // ========================================
      // OPERATIONAL
      // ========================================
      {
        config_key: 'provider_timeout_seconds',
        config_value: '30',
        config_category: 'operational',
        data_type: 'number',
        description: 'Seconds to wait for driver to respond to trip request'
      },
      {
        config_key: 'search_radius_km',
        config_value: '10',
        config_category: 'operational',
        data_type: 'number',
        description: 'Default search radius to find nearby drivers'
      },
      {
        config_key: 'provider_offline_minutes',
        config_value: '25',
        config_category: 'operational',
        data_type: 'number',
        description: 'Minutes of inactivity before marking driver offline'
      },
      {
        config_key: 'scheduled_ride_buffer_minutes',
        config_value: '30',
        config_category: 'operational',
        data_type: 'number',
        description: 'Minutes before scheduled ride to start looking for drivers'
      },
      {
        config_key: 'scheduled_ride_retry_count',
        config_value: '3',
        config_category: 'operational',
        data_type: 'number',
        description: 'Number of times to retry finding driver for scheduled ride'
      },
      {
        config_key: 'max_passengers_per_ride',
        config_value: '8',
        config_category: 'operational',
        data_type: 'number',
        description: 'Maximum passengers allowed per ride'
      },
      {
        config_key: 'provider_min_wallet_amount_cash',
        config_value: '50.00',
        config_category: 'operational',
        data_type: 'number',
        description: 'Minimum wallet balance for driver to receive cash trips'
      },
      
      // ========================================
      // PAYMENT
      // ========================================
      {
        config_key: 'default_payment_gateway',
        config_value: 'stripe',
        config_category: 'payment',
        data_type: 'string',
        is_public: true,
        description: 'Default payment gateway (stripe, paypal, etc.)'
      },
      {
        config_key: 'payment_mode_cash_enabled',
        config_value: 'true',
        config_category: 'payment',
        data_type: 'boolean',
        is_public: true,
        description: 'Enable cash payment option'
      },
      {
        config_key: 'payment_mode_card_enabled',
        config_value: 'true',
        config_category: 'payment',
        data_type: 'boolean',
        is_public: true,
        description: 'Enable card payment option'
      },
      {
        config_key: 'payment_mode_wallet_enabled',
        config_value: 'true',
        config_category: 'payment',
        data_type: 'boolean',
        is_public: true,
        description: 'Enable wallet payment option'
      },
      
      // ========================================
      // APP INFO
      // ========================================
      {
        config_key: 'android_user_app_url',
        config_value: 'https://play.google.com/store/apps/details?id=com.joltcab.user',
        config_category: 'app_info',
        data_type: 'string',
        is_public: true,
        description: 'Android passenger app URL on Play Store'
      },
      {
        config_key: 'android_driver_app_url',
        config_value: 'https://play.google.com/store/apps/details?id=com.joltcab.driver',
        config_category: 'app_info',
        data_type: 'string',
        is_public: true,
        description: 'Android driver app URL on Play Store'
      },
      {
        config_key: 'ios_user_app_url',
        config_value: 'https://apps.apple.com/app/joltcab/id123456789',
        config_category: 'app_info',
        data_type: 'string',
        is_public: true,
        description: 'iOS passenger app URL on App Store'
      },
      {
        config_key: 'ios_driver_app_url',
        config_value: 'https://apps.apple.com/app/joltcab-driver/id987654321',
        config_category: 'app_info',
        data_type: 'string',
        is_public: true,
        description: 'iOS driver app URL on App Store'
      },
      {
        config_key: 'android_user_app_version',
        config_value: '1.0.0',
        config_category: 'app_info',
        data_type: 'string',
        is_public: true,
        description: 'Current Android passenger app version'
      },
      {
        config_key: 'android_driver_app_version',
        config_value: '1.0.0',
        config_category: 'app_info',
        data_type: 'string',
        is_public: true,
        description: 'Current Android driver app version'
      },
      {
        config_key: 'ios_user_app_version',
        config_value: '1.0.0',
        config_category: 'app_info',
        data_type: 'string',
        is_public: true,
        description: 'Current iOS passenger app version'
      },
      {
        config_key: 'ios_driver_app_version',
        config_value: '1.0.0',
        config_category: 'app_info',
        data_type: 'string',
        is_public: true,
        description: 'Current iOS driver app version'
      },
      
      // ========================================
      // CONTACT
      // ========================================
      {
        config_key: 'admin_email',
        config_value: 'admin@joltcab.com',
        config_category: 'contact',
        data_type: 'string',
        is_public: true,
        description: 'Admin contact email'
      },
      {
        config_key: 'admin_phone',
        config_value: '+14707484747',
        config_category: 'contact',
        data_type: 'string',
        is_public: true,
        description: 'Admin contact phone'
      },
      {
        config_key: 'support_email',
        config_value: 'support@joltcab.com',
        config_category: 'contact',
        data_type: 'string',
        is_public: true,
        description: 'Support email for users'
      },
      {
        config_key: 'support_phone',
        config_value: '+14707484747',
        config_category: 'contact',
        data_type: 'string',
        is_public: true,
        description: 'Support phone for users (WhatsApp)'
      },
      
      // ========================================
      // PRICING (defaults)
      // ========================================
      {
        config_key: 'default_base_price',
        config_value: '5.00',
        config_category: 'pricing',
        data_type: 'number',
        description: 'Default base price for trips'
      },
      {
        config_key: 'default_min_fare',
        config_value: '3.50',
        config_category: 'pricing',
        data_type: 'number',
        description: 'Default minimum fare'
      },
      {
        config_key: 'default_price_per_km',
        config_value: '1.75',
        config_category: 'pricing',
        data_type: 'number',
        description: 'Default price per kilometer'
      },
      {
        config_key: 'default_price_per_minute',
        config_value: '0.25',
        config_category: 'pricing',
        data_type: 'number',
        description: 'Default price per minute'
      },
      {
        config_key: 'default_cancellation_fee',
        config_value: '3.50',
        config_category: 'pricing',
        data_type: 'number',
        description: 'Default cancellation fee'
      },
      {
        config_key: 'default_provider_commission',
        config_value: '15',
        config_category: 'pricing',
        data_type: 'number',
        description: 'Default platform commission percentage (driver keeps 85%)'
      },
      
      // ========================================
      // REFERRAL
      // ========================================
      {
        config_key: 'referral_bonus_friend',
        config_value: '10.00',
        config_category: 'referral',
        data_type: 'number',
        description: 'Bonus amount for new user who uses referral code'
      },
      {
        config_key: 'referral_bonus_self',
        config_value: '5.00',
        config_category: 'referral',
        data_type: 'number',
        description: 'Bonus amount for user whose code was used'
      },
      {
        config_key: 'referral_max_uses',
        config_value: '10',
        config_category: 'referral',
        data_type: 'number',
        description: 'Maximum times a referral code can be used'
      },
      
      // ========================================
      // BUSINESS
      // ========================================
      {
        config_key: 'app_name',
        config_value: 'JoltCab',
        config_category: 'business',
        data_type: 'string',
        is_public: true,
        description: 'Application name'
      },
      {
        config_key: 'company_name',
        config_value: 'JoltCab Inc.',
        config_category: 'business',
        data_type: 'string',
        is_public: true,
        description: 'Legal company name'
      },
      {
        config_key: 'default_currency',
        config_value: 'USD',
        config_category: 'business',
        data_type: 'string',
        is_public: true,
        description: 'Default currency code'
      },
      {
        config_key: 'default_currency_symbol',
        config_value: '$',
        config_category: 'business',
        data_type: 'string',
        is_public: true,
        description: 'Default currency symbol'
      },
      {
        config_key: 'default_distance_unit',
        config_value: 'km',
        config_category: 'business',
        data_type: 'string',
        is_public: true,
        description: 'Default distance unit (km or mile)'
      },
      {
        config_key: 'default_country_code',
        config_value: '+1',
        config_category: 'business',
        data_type: 'string',
        is_public: true,
        description: 'Default country phone code'
      },
      {
        config_key: 'phone_number_length',
        config_value: '10',
        config_category: 'business',
        data_type: 'number',
        is_public: true,
        description: 'Standard phone number length (without country code)'
      },
      
      // ========================================
      // GENERAL
      // ========================================
      {
        config_key: 'maintenance_mode',
        config_value: 'false',
        config_category: 'general',
        data_type: 'boolean',
        is_public: true,
        description: 'Enable maintenance mode (disable bookings)'
      },
      {
        config_key: 'maintenance_message',
        config_value: 'We are currently under maintenance. Please try again later.',
        config_category: 'general',
        data_type: 'string',
        is_public: true,
        description: 'Message to show during maintenance'
      }
    ];

    // Check if already seeded
    const existing = await base44.asServiceRole.entities.SystemConfiguration.list();
    if (existing.length > 0) {
      return Response.json({ 
        success: false, 
        message: 'System configuration already seeded',
        count: existing.length
      });
    }

    // Bulk create
    await base44.asServiceRole.entities.SystemConfiguration.bulkCreate(systemConfigs);

    return Response.json({ 
      success: true, 
      message: 'System configuration seeded successfully',
      count: systemConfigs.length
    });

  } catch (error) {
    console.error('Seed system config error:', error);
    return Response.json({ 
      success: false, 
      error: error.message 
    }, { status: 500 });
  }
});