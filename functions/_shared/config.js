/**
 * Shared Configuration Utilities
 * Import this in functions that need config
 */

import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';
import Stripe from 'npm:stripe@17.4.0';
import twilio from 'npm:twilio@5.3.5';

// ============================================
// SYSTEM CONFIGURATION
// ============================================

const DEFAULT_CONFIG = {
  app_name: 'JoltCab',
  admin_country: 'United States',
  admin_currency_code: 'USD',
  admin_currency_sign: '$',
  admin_timezone: 'America/New_York',
  display_timezone: 'America/New_York',
  admin_phone: '',
  admin_email: '',
  contact_email: '',
  default_latitude: '40.7128',
  default_longitude: '-74.0060',
  default_search_radius: '50',
  provider_timeout: '60',
  provider_offline_min: '5',
  scheduled_pre_start_min: '30',
  scheduled_retry_count: '3',
  find_nearest_driver_type: 'single',
  request_send_to_providers: '5',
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
};

export async function loadSystemConfig(req) {
  try {
    const base44 = createClientFromRequest(req);
    const configs = await base44.asServiceRole.entities.SystemConfiguration.list();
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

export async function getConfig(req, key, defaultValue = null) {
  try {
    const base44 = createClientFromRequest(req);
    const configs = await base44.asServiceRole.entities.SystemConfiguration.filter({ 
      config_key: key 
    });
    return configs[0] ? configs[0].config_value : defaultValue;
  } catch (error) {
    return defaultValue;
  }
}

export async function setConfig(req, key, value, category = 'general') {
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
}

// ============================================
// STRIPE
// ============================================

let stripeClient = null;

export function getStripe() {
  if (!stripeClient) {
    const apiKey = Deno.env.get('STRIPE_SECRET_KEY');
    if (!apiKey) return null;
    
    try {
      stripeClient = new Stripe(apiKey, {
        apiVersion: '2024-12-18.acacia',
      });
    } catch (error) {
      console.error('Error initializing Stripe:', error);
      return null;
    }
  }
  return stripeClient;
}

export async function createPaymentIntent(amount, currency = 'usd', metadata = {}) {
  const stripe = getStripe();
  if (!stripe) throw new Error('Stripe not configured');

  return await stripe.paymentIntents.create({
    amount: Math.round(amount * 100),
    currency,
    metadata,
    automatic_payment_methods: { enabled: true },
  });
}

// ============================================
// TWILIO
// ============================================

let twilioClient = null;

export function getTwilio() {
  if (!twilioClient) {
    const accountSid = Deno.env.get('TWILIO_ACCOUNT_SID');
    const authToken = Deno.env.get('TWILIO_AUTH_TOKEN');
    if (!accountSid || !authToken) return null;
    
    try {
      twilioClient = twilio(accountSid, authToken);
    } catch (error) {
      console.error('Error initializing Twilio:', error);
      return null;
    }
  }
  return twilioClient;
}

export async function sendSMS(to, message) {
  const client = getTwilio();
  const fromNumber = Deno.env.get('TWILIO_PHONE_NUMBER');
  if (!client || !fromNumber) throw new Error('Twilio not configured');

  const result = await client.messages.create({
    body: message,
    from: fromNumber,
    to: to
  });
  
  return { success: true, sid: result.sid, status: result.status };
}

// ============================================
// GOOGLE MAPS
// ============================================

export async function geocodeAddress(address) {
  const apiKey = Deno.env.get('GOOGLE_MAPS_API_KEY');
  if (!apiKey) throw new Error('Google Maps API key not configured');

  const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(address)}&key=${apiKey}`;
  const response = await fetch(url);
  const data = await response.json();
  
  if (data.status !== 'OK') throw new Error(`Geocoding failed: ${data.status}`);
  
  const location = data.results[0].geometry.location;
  return {
    latitude: location.lat,
    longitude: location.lng,
    formatted_address: data.results[0].formatted_address
  };
}

export async function calculateRoute(origin, destination, waypoints = []) {
  const apiKey = Deno.env.get('GOOGLE_MAPS_API_KEY');
  if (!apiKey) throw new Error('Google Maps API key not configured');

  let url = `https://maps.googleapis.com/maps/api/directions/json?origin=${origin}&destination=${destination}&key=${apiKey}`;
  if (waypoints.length > 0) {
    url += `&waypoints=${waypoints.join('|')}`;
  }
  
  const response = await fetch(url);
  const data = await response.json();
  
  if (data.status !== 'OK') throw new Error(`Route calculation failed: ${data.status}`);
  
  const route = data.routes[0];
  const leg = route.legs[0];
  
  return {
    distance: leg.distance.value / 1000,
    duration: leg.duration.value / 60,
    polyline: route.overview_polyline.points,
    start_address: leg.start_address,
    end_address: leg.end_address
  };
}

// ============================================
// EMAIL
// ============================================

export async function sendEmail(req, { to, subject, body, from_name = 'JoltCab' }) {
  const base44 = createClientFromRequest(req);
  
  try {
    const configs = await base44.asServiceRole.entities.EmailSettings.list();
    const emailSettings = configs[0];
    
    if (!emailSettings || !emailSettings.is_active) {
      return await base44.integrations.Core.SendEmail({
        from_name, to, subject, body
      });
    }

    return await base44.integrations.Core.SendEmail({
      from_name, to, subject, body
    });
  } catch (error) {
    console.error('Error sending email:', error);
    throw error;
  }
}

export async function sendTemplateEmail(req, templateKey, to, variables = {}) {
  const base44 = createClientFromRequest(req);
  
  const templates = await base44.asServiceRole.entities.EmailTemplate.filter({
    template_key: templateKey,
    is_active: true
  });
  
  if (!templates[0]) throw new Error(`Email template not found: ${templateKey}`);
  
  const template = templates[0];
  let subject = template.subject;
  let body = template.body_html;
  
  Object.entries(variables).forEach(([key, value]) => {
    const placeholder = `{{${key}}}`;
    subject = subject.replace(new RegExp(placeholder, 'g'), value);
    body = body.replace(new RegExp(placeholder, 'g'), value);
  });
  
  return await sendEmail(req, { to, subject, body });
}

// ============================================
// CONSTANTS
// ============================================

export const USER_ROLES = {
  USER: 'user',
  DRIVER: 'driver',
  CORPORATE: 'corporate',
  HOTEL: 'hotel',
  DISPATCHER: 'dispatcher',
  PARTNER: 'partner',
  ADMIN: 'admin'
};

export const RIDE_STATUS = {
  REQUESTED: 'requested',
  NEGOTIATING: 'negotiating',
  ACCEPTED: 'accepted',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled'
};

export const PAYMENT_METHODS = {
  CASH: 'cash',
  CARD: 'card',
  WALLET: 'wallet'
};

export const NOTIFICATION_TYPES = {
  RIDE_REQUEST: 'ride_request',
  RIDE_ACCEPTED: 'ride_accepted',
  RIDE_STARTED: 'ride_started',
  RIDE_COMPLETED: 'ride_completed',
  RIDE_CANCELLED: 'ride_cancelled',
  PAYMENT: 'payment',
  MESSAGE: 'message',
  RATING: 'rating',
  ALERT: 'alert',
  INFO: 'info',
  PROMO: 'promo'
};

export const DEFAULT_COMMISSION_RATE = 15;
export const PROVIDER_COMMISSION_RATE = 85;