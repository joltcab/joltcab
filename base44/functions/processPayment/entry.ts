import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * PROCESS PAYMENT - Procesar pago de viaje
 * Determina automáticamente el mejor método de pago:
 * 1. Wallet (si hay fondos suficientes)
 * 2. Tarjeta guardada
 * 3. Crear nuevo payment intent
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { 
      ride_id,
      payment_method = 'auto', // auto, wallet, card, cash
      payment_method_id = null
    } = await req.json();

    if (!ride_id) {
      return Response.json({ error: 'Ride ID required' }, { status: 400 });
    }

    // 1. Obtener información del viaje
    const rides = await base44.entities.Ride.filter({ id: ride_id });
    
    if (!rides[0]) {
      return Response.json({ error: 'Ride not found' }, { status: 404 });
    }

    const ride = rides[0];

    // Verificar que el usuario es el pasajero
    if (ride.passenger_email !== user.email && user.role !== 'admin') {
      return Response.json({ error: 'Unauthorized' }, { status: 403 });
    }

    // Verificar que el viaje está completado
    if (ride.status !== 'completed') {
      return Response.json({ 
        error: 'Ride must be completed before payment',
        current_status: ride.status 
      }, { status: 400 });
    }

    const amount = ride.agreed_price;
    if (!amount || amount <= 0) {
      return Response.json({ error: 'Invalid ride amount' }, { status: 400 });
    }

    // 2. Intentar pago automático
    let paymentResult = null;
    let paymentMethodUsed = payment_method;

    if (payment_method === 'auto' || payment_method === 'wallet') {
      // Intentar pago con wallet
      const wallets = await base44.entities.Wallet.filter({
        user_email: user.email
      });

      if (wallets[0] && wallets[0].balance >= amount) {
        // Pagar con wallet
        const transferResult = await base44.functions.invoke('walletTransfer', {
          to_email: ride.driver_email,
          amount: amount,
          description: `Payment for ride ${ride_id}`,
          ride_id: ride_id,
          transfer_type: 'ride_payment'
        });

        if (transferResult.data?.success) {
          paymentMethodUsed = 'wallet';
          paymentResult = {
            success: true,
            method: 'wallet',
            amount: amount
          };
        }
      }
    }

    // 3. Si no se pagó con wallet, intentar con tarjeta
    if (!paymentResult && (payment_method === 'auto' || payment_method === 'card')) {
      // Obtener método de pago guardado
      let cardPaymentMethodId = payment_method_id;

      if (!cardPaymentMethodId) {
        const paymentMethods = await base44.entities.PaymentMethod.filter({
          user_email: user.email,
          is_default: true
        });

        if (paymentMethods[0]) {
          cardPaymentMethodId = paymentMethods[0].token;
        }
      }

      if (cardPaymentMethodId) {
        // Crear payment intent con tarjeta
        const stripeResult = await base44.functions.invoke('stripePaymentIntent', {
          amount: amount,
          payment_method_id: cardPaymentMethodId,
          ride_id: ride_id,
          description: `Payment for ride ${ride_id}`
        });

        if (stripeResult.data?.success) {
          paymentMethodUsed = 'card';
          paymentResult = {
            success: true,
            method: 'card',
            amount: amount,
            payment_intent_id: stripeResult.data.payment_intent.id
          };
        }
      }
    }

    // 4. Si es pago en efectivo
    if (payment_method === 'cash') {
      paymentMethodUsed = 'cash';
      paymentResult = {
        success: true,
        method: 'cash',
        amount: amount
      };

      // Crear transacción de efectivo
      await base44.entities.Transaction.create({
        user_email: user.email,
        type: 'ride_payment',
        amount: amount,
        currency: 'USD',
        payment_method: 'cash',
        status: 'completed',
        reference: `cash_${ride_id}`,
        ride_id: ride_id,
        description: `Cash payment for ride ${ride_id}`
      });
    }

    // 5. Si no se pudo procesar pago, devolver error
    if (!paymentResult) {
      return Response.json({ 
        error: 'Unable to process payment',
        message: 'Please add a payment method or top up your wallet'
      }, { status: 400 });
    }

    // 6. Actualizar estado del viaje
    await base44.entities.Ride.update(ride_id, {
      payment_method: paymentMethodUsed
    });

    // 7. Enviar notificaciones
    await base44.functions.invoke('sendNotification', {
      user_email: user.email,
      type: 'payment',
      title: 'Payment Successful',
      message: `Your payment of $${amount.toFixed(2)} was processed`,
      data: { ride_id, amount }
    });

    await base44.functions.invoke('sendNotification', {
      user_email: ride.driver_email,
      type: 'payment',
      title: 'Payment Received',
      message: `You received $${amount.toFixed(2)} for the ride`,
      data: { ride_id, amount }
    });

    return Response.json({
      success: true,
      payment: {
        ride_id: ride_id,
        amount: amount,
        method: paymentMethodUsed,
        currency: 'USD',
        status: 'completed'
      },
      ...paymentResult
    });

  } catch (error) {
    console.error('Process payment error:', error);
    return Response.json({ 
      error: error.message || 'Failed to process payment' 
    }, { status: 500 });
  }
});