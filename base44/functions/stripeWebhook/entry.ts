import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';
import Stripe from 'npm:stripe@14.10.0';

/**
 * STRIPE WEBHOOK - Handle Stripe events
 * Events:
 * - payment_intent.succeeded
 * - payment_intent.payment_failed
 * - charge.refunded
 * - customer.subscription.updated
 * - invoice.payment_succeeded
 * 
 * Setup: Add webhook in Stripe Dashboard
 * URL: https://your-app.base44.com/functions/stripeWebhook
 * Events to subscribe: payment_intent.succeeded, payment_intent.payment_failed, charge.refunded
 */

const STRIPE_SECRET_KEY = Deno.env.get("STRIPE_SECRET_KEY");
const STRIPE_WEBHOOK_SECRET = Deno.env.get("STRIPE_WEBHOOK_SECRET");

const stripe = new Stripe(STRIPE_SECRET_KEY, {
  apiVersion: '2023-10-16',
});

Deno.serve(async (req) => {
  try {
    const signature = req.headers.get('stripe-signature');
    const body = await req.text();

    if (!STRIPE_WEBHOOK_SECRET) {
      console.error('STRIPE_WEBHOOK_SECRET not configured');
      return Response.json({ error: 'Webhook secret not configured' }, { status: 500 });
    }

    // Verify webhook signature
    let event;
    try {
      event = stripe.webhooks.constructEvent(body, signature, STRIPE_WEBHOOK_SECRET);
    } catch (err) {
      console.error('Webhook signature verification failed:', err.message);
      return Response.json({ error: 'Invalid signature' }, { status: 400 });
    }

    const base44 = createClientFromRequest(req);

    console.log('Stripe webhook event:', event.type);

    switch (event.type) {
      case 'payment_intent.succeeded': {
        const paymentIntent = event.data.object;
        
        console.log('Payment succeeded:', paymentIntent.id);
        
        // Find transaction by reference
        const transactions = await base44.asServiceRole.entities.Transaction.filter({
          reference: paymentIntent.id
        });
        
        if (transactions[0]) {
          // Update transaction status
          await base44.asServiceRole.entities.Transaction.update(transactions[0].id, {
            status: 'completed'
          });

          // Update wallet balance
          const wallets = await base44.asServiceRole.entities.Wallet.filter({
            user_email: transactions[0].user_email
          });

          if (wallets[0]) {
            const newBalance = wallets[0].balance + transactions[0].amount;
            await base44.asServiceRole.entities.Wallet.update(wallets[0].id, {
              balance: newBalance
            });
          } else {
            // Create wallet if doesn't exist
            await base44.asServiceRole.entities.Wallet.create({
              user_email: transactions[0].user_email,
              balance: transactions[0].amount,
              currency: transactions[0].currency
            });
          }

          // Send notification
          await base44.asServiceRole.functions.invoke('sendNotification', {
            user_email: transactions[0].user_email,
            type: 'payment',
            title: '✅ Payment Successful',
            message: `Your payment of $${transactions[0].amount} was successful`,
            action_url: '/pages/Wallet',
            data: { transaction_id: transactions[0].id },
            channels: ['push', 'email']
          });
        }
        break;
      }

      case 'payment_intent.payment_failed': {
        const paymentIntent = event.data.object;
        
        console.log('Payment failed:', paymentIntent.id, paymentIntent.last_payment_error?.message);
        
        // Find transaction
        const transactions = await base44.asServiceRole.entities.Transaction.filter({
          reference: paymentIntent.id
        });
        
        if (transactions[0]) {
          // Update transaction status
          await base44.asServiceRole.entities.Transaction.update(transactions[0].id, {
            status: 'failed'
          });

          // Send notification
          await base44.asServiceRole.functions.invoke('sendNotification', {
            user_email: transactions[0].user_email,
            type: 'alert',
            title: '❌ Payment Failed',
            message: `Your payment failed: ${paymentIntent.last_payment_error?.message || 'Unknown error'}`,
            action_url: '/pages/Wallet',
            data: { transaction_id: transactions[0].id },
            channels: ['push', 'email']
          });
        }
        break;
      }

      case 'charge.refunded': {
        const charge = event.data.object;
        
        console.log('Refund processed:', charge.id);
        
        // Find original transaction
        const originalTx = await base44.asServiceRole.entities.Transaction.filter({
          reference: charge.payment_intent
        });

        if (originalTx[0]) {
          // Create refund transaction
          const refundAmount = charge.amount_refunded / 100;
          
          await base44.asServiceRole.entities.Transaction.create({
            user_email: originalTx[0].user_email,
            type: 'refund',
            amount: refundAmount,
            currency: originalTx[0].currency,
            payment_method: 'stripe',
            status: 'completed',
            reference: `refund_${charge.id}`,
            description: `Refund for ${originalTx[0].description}`,
          });

          // Update wallet
          const wallets = await base44.asServiceRole.entities.Wallet.filter({
            user_email: originalTx[0].user_email
          });

          if (wallets[0]) {
            const newBalance = wallets[0].balance + refundAmount;
            await base44.asServiceRole.entities.Wallet.update(wallets[0].id, {
              balance: newBalance
            });
          }

          // Send notification
          await base44.asServiceRole.functions.invoke('sendNotification', {
            user_email: originalTx[0].user_email,
            type: 'payment',
            title: '💰 Refund Processed',
            message: `You received a refund of $${refundAmount.toFixed(2)}`,
            action_url: '/pages/Wallet',
            channels: ['push', 'email']
          });
        }
        break;
      }

      case 'invoice.payment_succeeded': {
        const invoice = event.data.object;
        console.log('Invoice payment succeeded:', invoice.id);
        // Handle subscription payments if needed
        break;
      }

      case 'customer.subscription.updated': {
        const subscription = event.data.object;
        console.log('Subscription updated:', subscription.id);
        // Handle subscription updates if needed
        break;
      }

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return Response.json({ received: true });

  } catch (error) {
    console.error('Stripe webhook error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});