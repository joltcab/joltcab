# JoltCab Configuration Files

## Overview

These configuration files manage integrations with external services and system constants.

## Files

### `systemConfig.js`
Manages system configuration stored in the `SystemConfiguration` entity.

**Functions:**
- `loadSystemConfig(req)` - Load all config
- `getConfig(req, key, defaultValue)` - Get single config
- `setConfig(req, key, value, category)` - Set config
- `getConfigBoolean(req, key, defaultValue)` - Get boolean
- `getConfigNumber(req, key, defaultValue)` - Get number

### `stripeConfig.js`
Stripe payment integration.

**Functions:**
- `getStripe()` - Get Stripe client
- `createPaymentIntent(amount, currency, metadata)` - Create payment
- `createCustomer(email, name, metadata)` - Create customer
- `attachPaymentMethod(paymentMethodId, customerId)` - Attach payment
- `createRefund(paymentIntentId, amount)` - Process refund
- `verifyWebhookSignature(payload, signature)` - Verify webhook

**Environment Variables:**
- `STRIPE_SECRET_KEY` - Stripe secret key
- `STRIPE_WEBHOOK_SECRET` - Webhook secret

### `twilioConfig.js`
Twilio SMS/Voice integration.

**Functions:**
- `getTwilio()` - Get Twilio client
- `sendSMS(to, message)` - Send SMS
- `sendVerificationCode(to, code)` - Send verification
- `verifyWebhook(signature, url, params)` - Verify webhook

**Environment Variables:**
- `TWILIO_ACCOUNT_SID` - Account SID
- `TWILIO_AUTH_TOKEN` - Auth token
- `TWILIO_PHONE_NUMBER` - From number

### `googleMapsConfig.js`
Google Maps integration for geocoding and routing.

**Functions:**
- `geocodeAddress(address)` - Address to coordinates
- `reverseGeocode(lat, lng)` - Coordinates to address
- `calculateRoute(origin, destination, waypoints)` - Get route
- `calculateDistanceMatrix(origins, destinations)` - Distance matrix
- `snapToRoads(path)` - Snap path to roads

**Environment Variables:**
- `GOOGLE_MAPS_API_KEY` - Main API key
- `GOOGLE_MAPS_ROAD_API_KEY` - Roads API key (optional)

### `emailConfig.js`
Email sending functionality.

**Functions:**
- `sendEmail(req, { to, subject, body, from_name })` - Send email
- `sendTemplateEmail(req, templateKey, to, variables)` - Send template
- `sendVerificationEmail(req, to, code, name)` - Verification email
- `sendWelcomeEmail(req, to, name, role)` - Welcome email

### `constants.js`
System-wide constants and enums.

**Exports:**
- `USER_ROLES` - User role types
- `RIDE_STATUS` - Ride status types
- `PAYMENT_METHODS` - Payment methods
- `NOTIFICATION_TYPES` - Notification types
- `DOCUMENT_STATUS` - Document statuses
- And many more...

## Usage Examples

### System Config
```javascript
import { loadSystemConfig, getConfig } from './config/systemConfig.js';

// In a backend function
Deno.serve(async (req) => {
  const config = await loadSystemConfig(req);
  const timeout = config.provider_timeout;
  
  // Or get single value
  const currency = await getConfig(req, 'admin_currency_code', 'USD');
});
```

### Stripe
```javascript
import { createPaymentIntent } from './config/stripeConfig.js';

const paymentIntent = await createPaymentIntent(50.00, 'usd', {
  ride_id: 'ride_123'
});
```

### Twilio
```javascript
import { sendSMS } from './config/twilioConfig.js';

await sendSMS('+1234567890', 'Your ride has been confirmed!');
```

### Google Maps
```javascript
import { calculateRoute } from './config/googleMapsConfig.js';

const route = await calculateRoute(
  '40.7128,-74.0060',
  '40.7589,-73.9851'
);
```

### Email
```javascript
import { sendWelcomeEmail } from './config/emailConfig.js';

await sendWelcomeEmail(req, 'user@example.com', 'John', 'driver');
```

### Constants
```javascript
import { USER_ROLES, RIDE_STATUS } from './config/constants.js';

if (user.role === USER_ROLES.DRIVER) {
  // Driver logic
}

if (ride.status === RIDE_STATUS.COMPLETED) {
  // Completed ride logic
}
```

## Environment Variables

Set these in your Base44 app secrets:

### Required
- `STRIPE_SECRET_KEY` - Stripe payments
- `GOOGLE_MAPS_API_KEY` - Maps and geocoding
- `TWILIO_ACCOUNT_SID` - SMS
- `TWILIO_AUTH_TOKEN` - SMS
- `TWILIO_PHONE_NUMBER` - SMS from number

### Optional
- `STRIPE_WEBHOOK_SECRET` - Stripe webhooks
- `GOOGLE_MAPS_ROAD_API_KEY` - Roads API (uses main key if not set)

## Notes

- All config files use Deno and Base44 SDK
- External services (Stripe, Twilio, Google Maps) remain unchanged
- System configuration is stored in `SystemConfiguration` entity
- Base44 handles auth, database, and base infrastructure
- These configs handle external integrations only