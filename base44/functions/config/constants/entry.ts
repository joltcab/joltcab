/**
 * System Constants
 * Defines constant values used across the application
 */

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

export const PAYMENT_STATUS = {
  PENDING: 'pending',
  COMPLETED: 'completed',
  FAILED: 'failed',
  REFUNDED: 'refunded'
};

export const TRANSACTION_TYPES = {
  DEPOSIT: 'deposit',
  WITHDRAWAL: 'withdrawal',
  RIDE_PAYMENT: 'ride_payment',
  REFUND: 'refund',
  COMMISSION: 'commission',
  REFERRAL_BONUS: 'referral_bonus',
  PROMO_DISCOUNT: 'promo_discount'
};

export const DOCUMENT_STATUS = {
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  EXPIRED: 'expired'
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

export const VERIFICATION_STATUS = {
  PENDING: 'pending',
  IN_REVIEW: 'in_review',
  VERIFIED: 'verified',
  REJECTED: 'rejected'
};

export const SUPPORT_TICKET_STATUS = {
  OPEN: 'open',
  IN_PROGRESS: 'in_progress',
  RESOLVED: 'resolved',
  CLOSED: 'closed'
};

export const SUPPORT_TICKET_PRIORITY = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  URGENT: 'urgent'
};

export const CANCELLATION_REASONS = {
  CHANGED_MIND: 'changed_mind',
  WAITING_TOO_LONG: 'waiting_too_long',
  DRIVER_FAR: 'driver_far',
  FOUND_ANOTHER_RIDE: 'found_another_ride',
  WRONG_LOCATION: 'wrong_location',
  PASSENGER_NO_SHOW: 'passenger_no_show',
  PASSENGER_RUDE: 'passenger_rude',
  UNSAFE_LOCATION: 'unsafe_location',
  VEHICLE_ISSUE: 'vehicle_issue',
  EMERGENCY: 'emergency',
  OTHER: 'other'
};

export const DEFAULT_COMMISSION_RATE = 0; // JoltCab: sin comisión por viaje
export const PROVIDER_COMMISSION_RATE = 85; // 85% to provider

export const DISTANCE_UNITS = {
  KM: 'km',
  MILES: 'miles'
};

export const CURRENCY_CODES = {
  USD: 'USD',
  EUR: 'EUR',
  GBP: 'GBP',
  CAD: 'CAD'
};

export const TIMEZONES = [
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'America/Los_Angeles',
  'America/Anchorage',
  'Pacific/Honolulu',
  'Europe/London',
  'Europe/Paris',
  'Asia/Dubai',
  'Asia/Kolkata',
  'Asia/Singapore',
  'Asia/Tokyo',
  'Australia/Sydney',
  'Pacific/Auckland'
];

export const LANGUAGES = {
  EN: 'en',
  ES: 'es',
  FR: 'fr',
  PT: 'pt'
};

export const SERVICE_TYPES = {
  NORMAL: 'Normal',
  BUSINESS: 'Business'
};

export const PROMO_DISCOUNT_TYPES = {
  PERCENTAGE: 'percentage',
  FIXED: 'fixed'
};

export const DRIVER_STATUSES = {
  OFFLINE: 0,
  ONLINE: 1,
  BUSY: 2
};

export const PROVIDER_STATUSES = {
  SEARCHING: 0,
  ACCEPTED: 1,
  COMING: 2,
  ARRIVED: 3,
  PICKED_UP: 4,
  STARTED: 6,
  COMPLETED: 9,
  CANCELLED: 10
};

export const EMAIL_TEMPLATES = {
  WELCOME_USER: 'welcome_user',
  WELCOME_DRIVER: 'welcome_driver',
  WELCOME_CORPORATE: 'welcome_corporate',
  WELCOME_HOTEL: 'welcome_hotel',
  WELCOME_DISPATCHER: 'welcome_dispatcher',
  EMAIL_VERIFICATION: 'email_verification',
  PHONE_VERIFICATION: 'phone_verification',
  RIDE_REQUEST: 'ride_request',
  RIDE_ACCEPTED: 'ride_accepted',
  RIDE_COMPLETED: 'ride_completed',
  PAYMENT_RECEIPT: 'payment_receipt',
  DRIVER_APPROVED: 'driver_approved',
  DRIVER_REJECTED: 'driver_rejected',
  PASSWORD_RESET: 'password_reset'
};

export const SMS_TEMPLATES = {
  PHONE_VERIFICATION: 'phone_verification',
  RIDE_ACCEPTED: 'ride_accepted',
  RIDE_COMPLETED: 'ride_completed',
  DRIVER_ARRIVED: 'driver_arrived',
  PASSWORD_RESET: 'password_reset'
};

export default {
  USER_ROLES,
  RIDE_STATUS,
  PAYMENT_METHODS,
  PAYMENT_STATUS,
  TRANSACTION_TYPES,
  DOCUMENT_STATUS,
  NOTIFICATION_TYPES,
  VERIFICATION_STATUS,
  SUPPORT_TICKET_STATUS,
  SUPPORT_TICKET_PRIORITY,
  CANCELLATION_REASONS,
  DEFAULT_COMMISSION_RATE,
  PROVIDER_COMMISSION_RATE,
  DISTANCE_UNITS,
  CURRENCY_CODES,
  TIMEZONES,
  LANGUAGES,
  SERVICE_TYPES,
  PROMO_DISCOUNT_TYPES,
  DRIVER_STATUSES,
  PROVIDER_STATUSES,
  EMAIL_TEMPLATES,
  SMS_TEMPLATES
};