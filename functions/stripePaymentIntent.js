import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';
import Stripe from 'npm:stripe@14.10.0';

const STRIPE_SECRET_KEY = Deno.env.get("STRIPE_SECRET_KEY");
const stripe = new Stripe(STRIPE_SECRET_KEY);

/**
 * STRIPE PAYMENT INTENT - Crear payment intent para pagos
 * Usado para:
 * - Top-up de wallet
 * - Pago directo de viaje
 * - Pre-autorización de pago
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { 
      amount, 
      currency = 'usd',
      payment_method_id = null,
      save_payment_method = false,
      ride_id = null,
      description = 'JoltCab Payment'
    } = await req.json();

    if (!amount || amount <= 0) {
      return Response.json({ error: 'Invalid amount' }, { status: 400 });
    }

    // 1. Obtener o crear Stripe Customer
    let stripeCustomerId = user.stripe_customer_id;

    if (!stripeCustomerId) {
      const customer = await stripe.customers.create({
        email: user.email,
        name: user.full_name,
        metadata: {
          user_email: user.email,
          app: 'joltcab'
        }
      });

      stripeCustomerId = customer.id;

      // Guardar Stripe Customer ID en usuario
      await base44.auth.updateMe({
        stripe_customer_id: stripeCustomerId
      });
    }

    // 2. Crear Payment Intent
    const paymentIntentData = {
      amount: Math.round(amount * 100), // Convertir a centavos
      currency: currency.toLowerCase(),
      customer: stripeCustomerId,
      description: description,
      metadata: {
        user_email: user.email,
        ride_id: ride_id || 'wallet_topup',
        app: 'joltcab'
      }
    };

    // Si hay método de pago específico, usarlo
    if (payment_method_id) {
      paymentIntentData.payment_method = payment_method_id;
      paymentIntentData.confirm = true;
      paymentIntentData.return_url = `${Deno.env.get('APP_URL')}/payment-success`;
    }

    // Si se debe guardar el método de pago
    if (save_payment_method) {
      paymentIntentData.setup_future_usage = 'off_session';
    }

    const paymentIntent = await stripe.paymentIntents.create(paymentIntentData);

    // 3. Crear registro de transacción
    const transaction = await base44.entities.Transaction.create({
      user_email: user.email,
      type: ride_id ? 'ride_payment' : 'deposit',
      amount: amount,
      currency: currency.toUpperCase(),
      payment_method: 'stripe',
      status: 'pending',
      reference: paymentIntent.id,
      ride_id: ride_id,
      description: description
    });

    return Response.json({
      success: true,
      payment_intent: {
        id: paymentIntent.id,
        client_secret: paymentIntent.client_secret,
        status: paymentIntent.status,
        amount: amount,
        currency: currency
      },
      transaction_id: transaction.id,
      requires_action: paymentIntent.status === 'requires_action',
      next_action_url: paymentIntent.next_action?.redirect_to_url?.url
    });

  } catch (error) {
    console.error('Stripe payment intent error:', error);
    return Response.json({ 
      error: error.message || 'Failed to create payment intent' 
    }, { status: 500 });
  }
});