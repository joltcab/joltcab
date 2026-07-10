import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * VERIFY CONFIG STATUS - Muestra exactamente qué configs están guardadas
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    
    // Verify admin
    const user = await base44.auth.me();
    if (!user || user.role !== 'admin') {
      return Response.json({ error: 'Unauthorized - Admin only' }, { status: 401 });
    }

    console.log('🔍 Verificando configuraciones guardadas...');

    // Get ALL configs from database
    const allConfigs = await base44.asServiceRole.entities.SystemConfiguration.list();
    
    console.log(`📊 Total configs en DB: ${allConfigs.length}`);

    // Filter critical APIs
    const criticalKeys = [
      'google_maps_api_key',
      'stripe_secret_key',
      'stripe_publishable_key',
      'twilio_account_sid',
      'twilio_auth_token',
      'twilio_phone_number'
    ];

    const apiStatus = {};
    
    criticalKeys.forEach(key => {
      const config = allConfigs.find(c => c.config_key === key);
      apiStatus[key] = {
        exists: !!config,
        value_preview: config ? `${config.config_value.substring(0, 20)}...` : null,
        category: config?.config_category,
        created_date: config?.created_date
      };
    });

    // Also check Environment Variables
    const envStatus = {};
    const envKeys = {
      'google_maps_api_key': 'GOOGLE_MAPS_API_KEY',
      'stripe_secret_key': 'STRIPE_SECRET_KEY',
      'twilio_account_sid': 'TWILIO_ACCOUNT_SID',
      'twilio_auth_token': 'TWILIO_AUTH_TOKEN'
    };

    Object.entries(envKeys).forEach(([dbKey, envKey]) => {
      const envValue = Deno.env.get(envKey);
      envStatus[dbKey] = {
        env_var: envKey,
        exists: !!envValue,
        value_preview: envValue ? `${envValue.substring(0, 20)}...` : null
      };
    });

    return Response.json({
      success: true,
      timestamp: new Date().toISOString(),
      database_configs: {
        total: allConfigs.length,
        critical_apis: apiStatus
      },
      environment_variables: envStatus,
      recommendation: "Si las configs están en Database, las funciones deben usar getConfig() helper en lugar de Deno.env.get()"
    });

  } catch (error) {
    console.error('❌ [VerifyConfigStatus] Error:', error);
    return Response.json({ 
      success: false,
      error: error.message 
    }, { status: 500 });
  }
});