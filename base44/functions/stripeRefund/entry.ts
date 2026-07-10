import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';
import Stripe from 'npm:stripe@14.10.0';

const STRIPE_SECRET_KEY = Deno.env.get("STRIPE_SECRET_KEY");
const stripe = new Stripe(STRIPE_SECRET_KEY);

/**
 * STRIPE REFUND - Procesar reembolsos de pagos
 * Usado para:
 * - Cancelaciones de viajes
 * - Disputas resueltas a favor del usuario
 * - Errores de cobro
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { 
      payment_intent_id,
      amount = null, // null = reembolso completo
      reason = 'requested_by_customer',
      ride_id = null
    } = await req.json();

    if (!payment_intent_id) {
      return Response.json({ error: 'Payment intent ID required' }, { status: 400 });
    }

    // 1. Verificar que el pago pertenece al usuario (o es admin)
    const transactions = await base44.entities.Transaction.filter({
      reference: payment_intent_id
    });

    if (!transactions[0]) {
      return Response.json({ error: 'Transaction not found' }, { status: 404 });
    }

    const transaction = transactions[0];

    if (transaction.user_email !== user.email && user.role !== 'admin') {
      return Response.json({ error: 'Unauthorized' }, { status: 403 });
    }

    // 2. Verificar que no se haya reembolsado ya
    if (transaction.status === 'refunded') {
      return Response.json({ error: 'Already refunded' }, { status: 400 });
    }

    // 3. Crear reembolso en Stripe
    const refundData = {
      payment_intent: payment_intent_id,
      reason: reason,
      metadata: {
        user_email: transaction.user_email,
        ride_id: ride_id || transaction.ride_id || 'unknown',
        requested_by: user.email
      }
    };

    if (amount) {
      refundData.amount = Math.round(amount * 100); // Convertir a centavos
    }

    const refund = await stripe.refunds.create(refundData);

    // 4. Actualizar transacción original
    await base44.entities.Transaction.update(transaction.id, {
      status: 'refunded'
    });

    // 5. Crear registro de reembolso
    const refundTransaction = await base44.entities.Transaction.create({
      user_email: transaction.user_email,
      type: 'refund',
      amount: refund.amount / 100,
      currency: refund.currency.toUpperCase(),
      payment_method: 'stripe',
      status: 'completed',
      reference: refund.id,
      ride_id: ride_id || transaction.ride_id,
      description: `Refund for transaction ${transaction.id}`
    });

    // 6. Actualizar wallet si es necesario
    const wallets = await base44.entities.Wallet.filter({
      user_email: transaction.user_email
    });

    if (wallets[0]) {
      const newBalance = wallets[0].balance + (refund.amount / 100);
      await base44.entities.Wallet.update(wallets[0].id, {
        balance: newBalance
      });
    }

    // 7. Enviar notificación
    await base44.functions.invoke('sendNotification', {
      user_email: transaction.user_email,
      type: 'payment',
      title: 'Refund Processed',
      message: `You received a refund of $${(refund.amount / 100).toFixed(2)}`,
      data: { 
        refund_id: refund.id,
        amount: refund.amount / 100
      }
    });

    return Response.json({
      success: true,
      refund: {
        id: refund.id,
        amount: refund.amount / 100,
        currency: refund.currency.toUpperCase(),
        status: refund.status,
        reason: refund.reason
      },
      transaction_id: refundTransaction.id
    });

  } catch (error) {
    console.error('Stripe refund error:', error);
    return Response.json({ 
      error: error.message || 'Failed to process refund' 
    }, { status: 500 });
  }
});