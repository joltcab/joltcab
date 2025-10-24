import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * System Configuration Manager
 * Loads configuration from SystemConfiguration entity
 */

const DEFAULT_CONFIG = {
  // App Settings
  app_name: 'JoltCab',
  admin_country: 'United States',
  admin_currency_code: 'USD',
  admin_currency_sign: '$',
  admin_timezone: 'America/New_York',
  display_timezone: 'America/New_York',
  
  // Contact
  admin_phone: '',
  admin_email: '',
  contact_email: '',
  
  // Map Defaults
  default_latitude: '40.7128',
  default_longitude: '-74.0060',
  default_search_radius: '50',
  
  // Operational
  provider_timeout: '60',
  provider_offline_min: '5',
  scheduled_pre_start_min: '30',
  scheduled_retry_count: '3',
  find_nearest_driver_type: 'single',
  request_send_to_providers: '5',
  
  // Features
  sms_notification: 'true',
  email_notification: 'true',
  user_path: 'true',
  provider_path: 'true',
  referral_card_payment: 'true',
  referral_cash_payment: 'true',
  user_email_verification: 'true',
  provider_email_verification: 'true',
  is_tip: 'true',
  is_toll: 'true',
  provider_initiate_trip: 'false',
  show_estimation_provider: 'true',
  show_estimation_user: 'true',
  
  // App Version Force Update
  android_user_force_update: 'false',
  android_provider_force_update: 'false',
  ios_user_force_update: 'false',
  ios_provider_force_update: 'false',
};

/**
 * Load system configuration
 * @param {Request} req - Incoming request
 * @returns {Promise<Object>} Configuration object
 */
export async function loadSystemConfig(req) {
  try {
    const base44 = createClientFromRequest(req);
    
    // Load all config from database
    const configs = await base44.asServiceRole.entities.SystemConfiguration.list();
    
    // Build config map
    const configMap = { ...DEFAULT_CONFIG };
    
    configs.forEach(config => {
      configMap[config.config_key] = config.config_value;
    });
    
    return configMap;
  } catch (error) {
    console.error('Error loading system config:', error);
    return DEFAULT_CONFIG;
  }
}

/**
 * Get single config value
 * @param {Request} req 
 * @param {string} key 
 * @param {*} defaultValue 
 * @returns {Promise<*>}
 */
export async function getConfig(req, key, defaultValue = null) {
  try {
    const base44 = createClientFromRequest(req);
    
    const configs = await base44.asServiceRole.entities.SystemConfiguration.filter({ 
      config_key: key 
    });
    
    if (configs[0]) {
      return configs[0].config_value;
    }
    
    return defaultValue;
  } catch (error) {
    console.error(`Error getting config ${key}:`, error);
    return defaultValue;
  }
}

/**
 * Set config value
 * @param {Request} req 
 * @param {string} key 
 * @param {*} value 
 * @param {string} category 
 * @returns {Promise<void>}
 */
export async function setConfig(req, key, value, category = 'general') {
  try {
    const base44 = createClientFromRequest(req);
    
    const existing = await base44.asServiceRole.entities.SystemConfiguration.filter({ 
      config_key: key 
    });
    
    if (existing[0]) {
      await base44.asServiceRole.entities.SystemConfiguration.update(existing[0].id, {
        config_value: String(value)
      });
    } else {
      await base44.asServiceRole.entities.SystemConfiguration.create({
        config_key: key,
        config_value: String(value),
        config_category: category,
        is_public: false
      });
    }
  } catch (error) {
    console.error(`Error setting config ${key}:`, error);
    throw error;
  }
}

/**
 * Get boolean config
 */
export async function getConfigBoolean(req, key, defaultValue = false) {
  const value = await getConfig(req, key, String(defaultValue));
  return value === 'true' || value === '1' || value === 'yes';
}

/**
 * Get number config
 */
export async function getConfigNumber(req, key, defaultValue = 0) {
  const value = await getConfig(req, key, String(defaultValue));
  const parsed = parseFloat(value);
  return isNaN(parsed) ? defaultValue : parsed;
}

export default {
  loadSystemConfig,
  getConfig,
  setConfig,
  getConfigBoolean,
  getConfigNumber,
  DEFAULT_CONFIG
};