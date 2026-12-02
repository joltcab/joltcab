import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';
import Stripe from 'npm:stripe@14.10.0';
import { processLoanWithholding } from '../../shared/driverLoans.ts';

const STRIPE_SECRET_KEY = Deno.env.get("STRIPE_SECRET_KEY");
const stripe = new Stripe(STRIPE_SECRET_KEY);

/**
 * PAYOUT DRIVER - Pagar ganancias a conductores
 * Procesa pagos semanales o bajo demanda a conductores
 * Métodos: Stripe Connect, Transferencia bancaria, Wallet
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    // Solo admin o el propio conductor pueden solicitar payout
    if (!user || (user.role !== 'admin' && user.role !== 'driver')) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { 
      driver_email,
      amount = null, // null = pagar todo disponible
      payout_method = 'stripe', // stripe, bank_transfer, wallet
      bank_account_id = null
    } = await req.json();

    const targetEmail = driver_email || user.email;

    // Si no es admin, solo puede pagar a sí mismo
    if (user.role !== 'admin' && targetEmail !== user.email) {
      return Response.json({ error: 'Unauthorized' }, { status: 403 });
    }

    // 1. Obtener perfil del conductor
    const drivers = await base44.asServiceRole.entities.DriverProfile.filter({
      user_email: targetEmail
    });

    if (!drivers[0]) {
      return Response.json({ error: 'Driver profile not found' }, { status: 404 });
    }

    const driver = drivers[0];

    // 2. Calcular ganancias disponibles
    const completedRides = await base44.asServiceRole.entities.Ride.filter({
      driver_email: targetEmail,
      status: 'completed'
    });

    // Obtener transacciones ya pagadas
    const paidOutTransactions = await base44.asServiceRole.entities.Transaction.filter({
      user_email: targetEmail,
      type: 'commission'
    });

    const paidOutRideIds = paidOutTransactions.map(t => t.ride_id);

    // Calcular ganancias pendientes
    const pendingRides = completedRides.filter(r => !paidOutRideIds.includes(r.id));
    
    let totalEarnings = 0;
    pendingRides.forEach(ride => {
      if (ride.agreed_price) {
        // Aplicar porcentaje de conductor (85% por defecto)
        const driverShare = ride.agreed_price * 0.85;
        totalEarnings += driverShare;
      }
    });

    if (totalEarnings === 0) {
      return Response.json({ 
        error: 'No earnings available for payout',
        pending_rides: 0,
        total_earnings: 0
      }, { status: 400 });
    }

    const payoutAmount = amount && amount < totalEarnings ? amount : totalEarnings;

    // Validar método de pago ANTES de retener préstamos
    if (payout_method === 'stripe' && !driver.stripe_account_id) {
      return Response.json({ error: 'Driver does not have Stripe Connect account' }, { status: 400 });
    }
    if (payout_method === 'bank_transfer' && (!driver.bank_account_number || !driver.bank_routing_number)) {
      return Response.json({ error: 'Driver bank details not configured' }, { status: 400 });
    }

    // Retener préstamos de la comunidad antes del payout
    let loanWithheld = 0;
    try {
      const wh = await processLoanWithholding(base44, targetEmail, payoutAmount);
      loanWithheld = wh.total_withheld || 0;
    } catch (e) {
      console.error('Loan withholding error:', e);
    }
    const netPayoutAmount = Math.max(0, Math.round((payoutAmount - loanWithheld) * 100) / 100);

    // 3. Procesar payout según método
    let payoutResult = { id: `withheld_${Date.now()}`, status: 'completed', amount: 0 };

    if (netPayoutAmount <= 0) {
      // Todas las ganancias pagaderas se retuvieron para reembolsar préstamos.
    } else if (payout_method === 'stripe') {
      // Stripe Connect Payout
      if (!driver.stripe_account_id) {
        return Response.json({ 
          error: 'Driver does not have Stripe Connect account' 
        }, { status: 400 });
      }

      payoutResult = await stripe.transfers.create({
        amount: Math.round(netPayoutAmount * 100),
        currency: 'usd',
        destination: driver.stripe_account_id,
        transfer_group: `payout_${targetEmail}_${Date.now()}`,
        metadata: {
          driver_email: targetEmail,
          rides_count: pendingRides.length
        }
      });

    } else if (payout_method === 'bank_transfer') {
      // Transferencia bancaria (requiere integración con banco)
      if (!driver.bank_account_number || !driver.bank_routing_number) {
        return Response.json({ 
          error: 'Driver bank details not configured' 
        }, { status: 400 });
      }

      // Aquí iría la lógica de transferencia bancaria
      // Por ahora, simulamos
      payoutResult = {
        id: `bank_${Date.now()}`,
        status: 'pending',
        amount: netPayoutAmount
      };

    } else if (payout_method === 'wallet') {
      // Pago a wallet interno
      const wallets = await base44.asServiceRole.entities.Wallet.filter({
        user_email: targetEmail
      });

      let wallet = wallets[0];
      if (!wallet) {
        wallet = await base44.asServiceRole.entities.Wallet.create({
          user_email: targetEmail,
          balance: 0,
          currency: 'USD'
        });
      }

      await base44.asServiceRole.entities.Wallet.update(wallet.id, {
        balance: wallet.balance + netPayoutAmount
      });

      payoutResult = {
        id: `wallet_${Date.now()}`,
        status: 'completed',
        amount: netPayoutAmount
      };
    }

    // 4. Crear registros de transacciones para cada viaje
    for (const ride of pendingRides) {
      const rideEarning = ride.agreed_price * 0.85;
      
      await base44.asServiceRole.entities.Transaction.create({
        user_email: targetEmail,
        type: 'commission',
        amount: rideEarning,
        currency: 'USD',
        payment_method: payout_method,
        status: 'completed',
        reference: payoutResult.id,
        ride_id: ride.id,
        description: `Driver earnings for ride ${ride.id}`
      });
    }

    // 5. Enviar notificación
    await base44.functions.invoke('sendNotification', {
      user_email: targetEmail,
      type: 'payment',
      title: 'Payout Processed',
      message: `You received $${netPayoutAmount.toFixed(2)} via ${payout_method}${loanWithheld > 0 ? ` (${loanWithheld.toFixed(2)} withheld for a community loan)` : ''}`,
      data: { 
        payout_id: payoutResult.id,
        amount: netPayoutAmount,
        loan_withheld: loanWithheld,
        rides_count: pendingRides.length
      }
    });

    return Response.json({
      success: true,
      payout: {
        driver_email: targetEmail,
        amount: netPayoutAmount,
        method: payout_method,
        payout_id: payoutResult.id,
        rides_paid: pendingRides.length,
        status: payoutResult.status
      },
      loan_withheld: loanWithheld,
      remaining_earnings: totalEarnings - payoutAmount
    });

  } catch (error) {
    console.error('Payout driver error:', error);
    return Response.json({ 
      error: error.message || 'Failed to process payout' 
    }, { status: 500 });
  }
});