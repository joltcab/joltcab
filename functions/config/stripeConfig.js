import Stripe from 'npm:stripe@17.4.0';

/**
 * Stripe Configuration
 * Initializes Stripe with secret key from environment
 */

let stripeClient = null;

export function getStripe() {
  if (!stripeClient) {
    const apiKey = Deno.env.get('STRIPE_SECRET_KEY');
    
    if (!apiKey) {
      console.warn('⚠️  Stripe API key not configured');
      console.warn('   Set STRIPE_SECRET_KEY in environment variables');
      return null;
    }

    try {
      stripeClient = new Stripe(apiKey, {
        apiVersion: '2024-12-18.acacia',
      });
      
      console.log('✓ Stripe initialized for payment processing');
    } catch (error) {
      console.error('✗ Error initializing Stripe:', error.message);
      return null;
    }
  }
  
  return stripeClient;
}

export async function createPaymentIntent(amount, currency = 'usd', metadata = {}) {
  const stripe = getStripe();
  
  if (!stripe) {
    throw new Error('Stripe not configured');
  }

  return await stripe.paymentIntents.create({
    amount: Math.round(amount * 100), // Convert to cents
    currency,
    metadata,
    automatic_payment_methods: {
      enabled: true,
    },
  });
}

export async function createCustomer(email, name, metadata = {}) {
  const stripe = getStripe();
  
  if (!stripe) {
    throw new Error('Stripe not configured');
  }

  return await stripe.customers.create({
    email,
    name,
    metadata
  });
}

export async function attachPaymentMethod(paymentMethodId, customerId) {
  const stripe = getStripe();
  
  if (!stripe) {
    throw new Error('Stripe not configured');
  }

  return await stripe.paymentMethods.attach(paymentMethodId, {
    customer: customerId,
  });
}

export async function createRefund(paymentIntentId, amount = null) {
  const stripe = getStripe();
  
  if (!stripe) {
    throw new Error('Stripe not configured');
  }

  const refundData = { payment_intent: paymentIntentId };
  
  if (amount) {
    refundData.amount = Math.round(amount * 100);
  }

  return await stripe.refunds.create(refundData);
}

export async function verifyWebhookSignature(payload, signature) {
  const stripe = getStripe();
  const webhookSecret = Deno.env.get('STRIPE_WEBHOOK_SECRET');
  
  if (!stripe || !webhookSecret) {
    throw new Error('Stripe webhook not configured');
  }

  try {
    return stripe.webhooks.constructEvent(payload, signature, webhookSecret);
  } catch (error) {
    console.error('Webhook signature verification failed:', error.message);
    throw error;
  }
}

export default {
  getStripe,
  createPaymentIntent,
  createCustomer,
  attachPaymentMethod,
  createRefund,
  verifyWebhookSignature
};