import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * WALLET TRANSFER - Transferencias entre wallets
 * Usado para:
 * - Pagar viajes desde wallet
 * - Transferir fondos a conductores
 * - Transferir entre usuarios
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { 
      to_email,
      amount,
      description = 'Wallet transfer',
      ride_id = null,
      transfer_type = 'peer_to_peer' // peer_to_peer, ride_payment, driver_payout
    } = await req.json();

    if (!to_email || !amount || amount <= 0) {
      return Response.json({ 
        error: 'Recipient email and valid amount required' 
      }, { status: 400 });
    }

    // 1. Obtener wallet del remitente
    const fromWallets = await base44.entities.Wallet.filter({
      user_email: user.email
    });

    if (!fromWallets[0]) {
      // Crear wallet si no existe
      await base44.entities.Wallet.create({
        user_email: user.email,
        balance: 0,
        currency: 'USD'
      });
      return Response.json({ 
        error: 'Insufficient funds' 
      }, { status: 400 });
    }

    const fromWallet = fromWallets[0];

    // 2. Verificar fondos suficientes
    if (fromWallet.balance < amount) {
      return Response.json({ 
        error: 'Insufficient funds',
        current_balance: fromWallet.balance,
        required: amount
      }, { status: 400 });
    }

    // 3. Obtener o crear wallet del receptor
    let toWallets = await base44.entities.Wallet.filter({
      user_email: to_email
    });

    if (!toWallets[0]) {
      await base44.entities.Wallet.create({
        user_email: to_email,
        balance: 0,
        currency: 'USD'
      });
      toWallets = await base44.entities.Wallet.filter({
        user_email: to_email
      });
    }

    const toWallet = toWallets[0];

    // 4. Realizar transferencia
    const newFromBalance = fromWallet.balance - amount;
    const newToBalance = toWallet.balance + amount;

    await base44.entities.Wallet.update(fromWallet.id, {
      balance: newFromBalance
    });

    await base44.entities.Wallet.update(toWallet.id, {
      balance: newToBalance
    });

    // 5. Crear registros de transacciones
    const debitTransaction = await base44.entities.Transaction.create({
      user_email: user.email,
      type: 'withdrawal',
      amount: -amount,
      currency: 'USD',
      payment_method: 'wallet',
      status: 'completed',
      reference: `transfer_out_${Date.now()}`,
      ride_id: ride_id,
      description: `Transfer to ${to_email}: ${description}`
    });

    const creditTransaction = await base44.entities.Transaction.create({
      user_email: to_email,
      type: 'deposit',
      amount: amount,
      currency: 'USD',
      payment_method: 'wallet',
      status: 'completed',
      reference: `transfer_in_${Date.now()}`,
      ride_id: ride_id,
      description: `Transfer from ${user.email}: ${description}`
    });

    // 6. Enviar notificaciones
    await base44.functions.invoke('sendNotification', {
      user_email: user.email,
      type: 'payment',
      title: 'Transfer Sent',
      message: `You sent $${amount.toFixed(2)} to ${to_email}`,
      data: { 
        transaction_id: debitTransaction.id,
        amount: amount,
        recipient: to_email
      }
    });

    await base44.functions.invoke('sendNotification', {
      user_email: to_email,
      type: 'payment',
      title: 'Payment Received',
      message: `You received $${amount.toFixed(2)} from ${user.full_name || user.email}`,
      data: { 
        transaction_id: creditTransaction.id,
        amount: amount,
        sender: user.email
      }
    });

    return Response.json({
      success: true,
      transfer: {
        from: user.email,
        to: to_email,
        amount: amount,
        new_sender_balance: newFromBalance,
        new_recipient_balance: newToBalance
      },
      transactions: {
        debit_id: debitTransaction.id,
        credit_id: creditTransaction.id
      }
    });

  } catch (error) {
    console.error('Wallet transfer error:', error);
    return Response.json({ 
      error: error.message || 'Failed to transfer funds' 
    }, { status: 500 });
  }
});