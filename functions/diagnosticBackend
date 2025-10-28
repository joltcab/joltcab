import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * DIAGNOSTIC BACKEND - Verifica el estado de todas las funciones críticas
 * Versión mejorada con mejor manejo de errores
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    
    // Verify admin
    let user;
    try {
      user = await base44.auth.me();
      if (!user || user.role !== 'admin') {
        return Response.json({ error: 'Unauthorized - Admin only' }, { status: 401 });
      }
    } catch (authError) {
      console.log('⚠️ Auth check failed:', authError.message);
      return Response.json({ error: 'Authentication failed' }, { status: 401 });
    }

    console.log('🔍 Starting backend diagnostic...');

    const results = {
      timestamp: new Date().toISOString(),
      overall_status: 'pass',
      tests: [],
      summary: {
        total: 0,
        passed: 0,
        failed: 0,
        warnings: 0
      }
    };

    // ===================================
    // TEST 1: API Keys Configuration
    // ===================================
    const apiKeysTest = {
      name: 'API Keys Configuration',
      status: 'pass',
      details: []
    };

    try {
      // Get configs from database
      const configs = await base44.asServiceRole.entities.SystemConfiguration.list();
      const configMap = {};
      configs.forEach(c => {
        configMap[c.config_key] = c.config_value;
      });

      const criticalKeys = [
        { key: 'google_maps_api_key', name: 'Google Maps', envVar: 'GOOGLE_MAPS_API_KEY', required: true },
        { key: 'stripe_secret_key', name: 'Stripe Secret', envVar: 'STRIPE_SECRET_KEY', required: true },
        { key: 'twilio_account_sid', name: 'Twilio SID', envVar: 'TWILIO_ACCOUNT_SID', required: true },
        { key: 'twilio_auth_token', name: 'Twilio Token', envVar: 'TWILIO_AUTH_TOKEN', required: true },
      ];

      for (const keyConfig of criticalKeys) {
        const inEnv = !!Deno.env.get(keyConfig.envVar);
        const inDB = !!configMap[keyConfig.key];
        const configured = inEnv || inDB;

        let message = '';
        if (configured) {
          const value = inEnv ? Deno.env.get(keyConfig.envVar) : configMap[keyConfig.key];
          const preview = value ? `${value.substring(0, 15)}...` : 'empty';
          message = inEnv 
            ? `✅ Environment Variable (${preview})` 
            : `✅ Database Config (${preview})`;
        } else {
          message = '❌ Not configured';
        }

        apiKeysTest.details.push({
          api: keyConfig.name,
          status: configured ? 'pass' : 'fail',
          message,
          sources: {
            environment: inEnv,
            database: inDB
          }
        });

        if (!configured && keyConfig.required) {
          apiKeysTest.status = 'fail';
        }
      }
    } catch (error) {
      console.error('Error checking API keys:', error);
      apiKeysTest.status = 'fail';
      apiKeysTest.details.push({
        api: 'SystemConfiguration',
        status: 'fail',
        message: `❌ Error: ${error.message}`
      });
    }

    results.tests.push(apiKeysTest);

    // ===================================
    // TEST 2: Database Entities
    // ===================================
    const entityTest = {
      name: 'Database Entities',
      status: 'pass',
      details: []
    };

    const criticalEntities = [
      'User',
      'DriverProfile',
      'Ride',
      'SystemConfiguration',
      'ServiceType',
      'Country',
      'City'
    ];

    for (const entity of criticalEntities) {
      try {
        const records = await base44.asServiceRole.entities[entity].list('', 1);
        entityTest.details.push({
          entity,
          status: 'pass',
          message: `✅ Accessible (${records?.length || 0} records)`
        });
      } catch (error) {
        entityTest.details.push({
          entity,
          status: 'fail',
          message: `❌ Error: ${error.message}`
        });
        entityTest.status = 'fail';
      }
    }

    results.tests.push(entityTest);

    // ===================================
    // TEST 3: System Configuration
    // ===================================
    const configTest = {
      name: 'System Configuration',
      status: 'pass',
      details: []
    };

    try {
      const configs = await base44.asServiceRole.entities.SystemConfiguration.list();
      const configMap = {};
      configs.forEach(c => {
        configMap[c.config_key] = c.config_value;
      });

      configTest.details.push({
        config: 'Total Configurations',
        status: 'pass',
        message: `✅ ${configs.length} configurations found`
      });

      const criticalConfigs = [
        { key: 'provider_timeout_seconds', default: '60' },
        { key: 'max_vehicle_age_years', default: '15' },
        { key: 'default_commission_rate', default: '15' },
        { key: 'cancellation_fee', default: '5' }
      ];

      for (const conf of criticalConfigs) {
        const value = configMap[conf.key];
        if (!value) {
          configTest.details.push({
            config: conf.key,
            status: 'warning',
            message: `⚠️ Not set (will use default: ${conf.default})`
          });
          if (configTest.status === 'pass') configTest.status = 'warning';
        } else {
          configTest.details.push({
            config: conf.key,
            status: 'pass',
            message: `✅ Set to: ${value}`
          });
        }
      }
    } catch (error) {
      console.error('Error checking system config:', error);
      configTest.status = 'fail';
      configTest.details.push({
        config: 'System Configuration',
        status: 'fail',
        message: `❌ Error: ${error.message}`
      });
    }

    results.tests.push(configTest);

    // ===================================
    // TEST 4: Roles
    // ===================================
    const roleTest = {
      name: 'Roles & Permissions',
      status: 'pass',
      details: []
    };

    try {
      const roles = await base44.asServiceRole.entities.Role.list();
      
      if (roles.length === 0) {
        roleTest.status = 'warning';
        roleTest.details.push({
          role: 'Roles',
          status: 'warning',
          message: '⚠️ No roles found. Run seedRoles function.'
        });
      } else {
        roleTest.details.push({
          role: 'Roles',
          status: 'pass',
          message: `✅ ${roles.length} roles configured`
        });
      }
    } catch (error) {
      console.error('Error checking roles:', error);
      roleTest.status = 'warning';
      roleTest.details.push({
        role: 'Roles',
        status: 'warning',
        message: `⚠️ Error accessing roles: ${error.message}`
      });
    }

    results.tests.push(roleTest);

    // ===================================
    // TEST 5: Service Types & Cities
    // ===================================
    const serviceTest = {
      name: 'Service Types & Pricing',
      status: 'pass',
      details: []
    };

    try {
      const [serviceTypes, countries, cities] = await Promise.all([
        base44.asServiceRole.entities.ServiceType.list().catch(() => []),
        base44.asServiceRole.entities.Country.list().catch(() => []),
        base44.asServiceRole.entities.City.list().catch(() => [])
      ]);

      serviceTest.details.push({
        item: 'Service Types',
        status: serviceTypes.length > 0 ? 'pass' : 'warning',
        message: serviceTypes.length > 0 ? `✅ ${serviceTypes.length} types` : '⚠️ No service types'
      });

      serviceTest.details.push({
        item: 'Countries',
        status: countries.length > 0 ? 'pass' : 'warning',
        message: countries.length > 0 ? `✅ ${countries.length} countries` : '⚠️ No countries'
      });

      serviceTest.details.push({
        item: 'Cities',
        status: cities.length > 0 ? 'pass' : 'warning',
        message: cities.length > 0 ? `✅ ${cities.length} cities` : '⚠️ No cities'
      });

      if (serviceTypes.length === 0 || countries.length === 0 || cities.length === 0) {
        serviceTest.status = 'warning';
      }
    } catch (error) {
      console.error('Error checking services:', error);
      serviceTest.status = 'warning';
      serviceTest.details.push({
        item: 'Services',
        status: 'warning',
        message: `⚠️ Error: ${error.message}`
      });
    }

    results.tests.push(serviceTest);

    // ===================================
    // TEST 6: Email & SMS Templates
    // ===================================
    const templateTest = {
      name: 'Notification Templates',
      status: 'pass',
      details: []
    };

    try {
      const [emailTemplates, smsTemplates] = await Promise.all([
        base44.asServiceRole.entities.EmailTemplate.list().catch(() => []),
        base44.asServiceRole.entities.SMSTemplate.list().catch(() => [])
      ]);

      templateTest.details.push({
        template: 'Email Templates',
        status: emailTemplates.length > 0 ? 'pass' : 'warning',
        message: emailTemplates.length > 0 
          ? `✅ ${emailTemplates.length} templates` 
          : '⚠️ No templates (run seedEmailTemplates)'
      });

      templateTest.details.push({
        template: 'SMS Templates',
        status: smsTemplates.length > 0 ? 'pass' : 'warning',
        message: smsTemplates.length > 0 
          ? `✅ ${smsTemplates.length} templates` 
          : '⚠️ No templates (run seedSMSTemplates)'
      });

      if (emailTemplates.length === 0 || smsTemplates.length === 0) {
        templateTest.status = 'warning';
      }
    } catch (error) {
      console.error('Error checking templates:', error);
      templateTest.status = 'warning';
      templateTest.details.push({
        template: 'Templates',
        status: 'warning',
        message: `⚠️ Error: ${error.message}`
      });
    }

    results.tests.push(templateTest);

    // ===================================
    // TEST 7: Admin Users
    // ===================================
    const adminTest = {
      name: 'Admin Users',
      status: 'pass',
      details: []
    };

    try {
      const adminUsers = await base44.asServiceRole.entities.AdminUser.list().catch(() => []);
      
      if (adminUsers.length === 0) {
        adminTest.status = 'warning';
        adminTest.details.push({
          admin: 'AdminUser',
          status: 'warning',
          message: '⚠️ No admin users found'
        });
      } else {
        adminTest.details.push({
          admin: 'AdminUser',
          status: 'pass',
          message: `✅ ${adminUsers.length} admin users`
        });
      }
    } catch (error) {
      console.error('Error checking admins:', error);
      adminTest.status = 'warning';
      adminTest.details.push({
        admin: 'AdminUser',
        status: 'warning',
        message: `⚠️ Error: ${error.message}`
      });
    }

    results.tests.push(adminTest);

    // ===================================
    // Calculate Summary
    // ===================================
    results.summary.total = results.tests.length;
    results.tests.forEach(test => {
      if (test.status === 'pass') results.summary.passed++;
      else if (test.status === 'fail') results.summary.failed++;
      else if (test.status === 'warning') results.summary.warnings++;
    });

    if (results.summary.failed > 0) {
      results.overall_status = 'fail';
    } else if (results.summary.warnings > 0) {
      results.overall_status = 'warning';
    } else {
      results.overall_status = 'pass';
    }

    console.log('✅ Backend diagnostic completed');
    console.log('Summary:', results.summary);

    return Response.json(results);

  } catch (error) {
    console.error('❌ [DiagnosticBackend] Fatal error:', error);
    return Response.json({ 
      error: error.message,
      stack: error.stack,
      overall_status: 'fail'
    }, { status: 500 });
  }
});