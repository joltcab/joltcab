import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

const STRIPE_WEBHOOK_SECRET = Deno.env.get("STRIPE_WEBHOOK_SECRET");

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    // Verify Stripe signature
    const signature = req.headers.get('stripe-signature');
    const body = await req.text();
    
    // En producción, verifica la firma aquí
    // const event = stripe.webhooks.constructEvent(body, signature, STRIPE_WEBHOOK_SECRET);
    
    const event = JSON.parse(body);

    switch (event.type) {
      case 'payment_intent.succeeded': {
        const paymentIntent = event.data.object;
        
        // Update transaction status
        const transactions = await base44.asServiceRole.entities.Transaction.filter({
          reference: paymentIntent.id
        });
        
        if (transactions[0]) {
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
          }
        }
        break;
      }

      case 'payment_intent.payment_failed': {
        const paymentIntent = event.data.object;
        
        // Update transaction status
        const transactions = await base44.asServiceRole.entities.Transaction.filter({
          reference: paymentIntent.id
        });
        
        if (transactions[0]) {
          await base44.asServiceRole.entities.Transaction.update(transactions[0].id, {
            status: 'failed'
          });
        }
        break;
      }

      case 'charge.refunded': {
        const charge = event.data.object;
        
        // Create refund transaction
        const originalTx = await base44.asServiceRole.entities.Transaction.filter({
          reference: charge.id
        });

        if (originalTx[0]) {
          await base44.asServiceRole.entities.Transaction.create({
            user_email: originalTx[0].user_email,
            type: 'refund',
            amount: charge.amount_refunded / 100,
            currency: charge.currency.toUpperCase(),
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
            const newBalance = wallets[0].balance + (charge.amount_refunded / 100);
            await base44.asServiceRole.entities.Wallet.update(wallets[0].id, {
              balance: newBalance
            });
          }
        }
        break;
      }
    }

    return Response.json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error);
    return Response.json({ error: error.message }, { status: 400 });
  }
});