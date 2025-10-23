import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * BANK TRANSFER - Gestionar transferencias bancarias
 * Usado para:
 * - Retiros de conductores a cuenta bancaria
 * - Top-up desde cuenta bancaria
 * - Pagos ACH/SEPA
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { 
      transfer_type = 'withdrawal', // withdrawal, deposit
      amount,
      bank_account_id = null,
      description = 'Bank transfer'
    } = await req.json();

    if (!amount || amount <= 0) {
      return Response.json({ error: 'Invalid amount' }, { status: 400 });
    }

    // 1. Obtener perfil del conductor (para retiros)
    if (transfer_type === 'withdrawal' && user.role === 'driver') {
      const drivers = await base44.entities.DriverProfile.filter({
        user_email: user.email
      });

      if (!drivers[0]) {
        return Response.json({ error: 'Driver profile not found' }, { status: 404 });
      }

      const driver = drivers[0];

      if (!driver.bank_account_number || !driver.bank_routing_number) {
        return Response.json({ 
          error: 'Bank account not configured' 
        }, { status: 400 });
      }

      // Verificar fondos en wallet
      const wallets = await base44.entities.Wallet.filter({
        user_email: user.email
      });

      if (!wallets[0] || wallets[0].balance < amount) {
        return Response.json({ 
          error: 'Insufficient funds',
          available: wallets[0]?.balance || 0,
          required: amount
        }, { status: 400 });
      }

      // Deducir de wallet
      await base44.entities.Wallet.update(wallets[0].id, {
        balance: wallets[0].balance - amount
      });

      // Crear registro de transferencia
      const transfer = await base44.entities.Transaction.create({
        user_email: user.email,
        type: 'withdrawal',
        amount: -amount,
        currency: 'USD',
        payment_method: 'bank_transfer',
        status: 'pending',
        reference: `bank_transfer_${Date.now()}`,
        description: `Withdrawal to ${driver.bank_account_holder} - ${description}`
      });

      // En producción, aquí se procesaría la transferencia ACH/SEPA real
      // Por ahora, marcar como pendiente para procesamiento manual

      // Notificar
      await base44.functions.invoke('sendNotification', {
        user_email: user.email,
        type: 'payment',
        title: 'Withdrawal Initiated',
        message: `Your withdrawal of $${amount.toFixed(2)} is being processed`,
        data: { 
          transfer_id: transfer.id,
          amount: amount
        }
      });

      return Response.json({
        success: true,
        transfer: {
          id: transfer.id,
          type: 'withdrawal',
          amount: amount,
          status: 'pending',
          bank_account: `****${driver.bank_account_number.slice(-4)}`,
          estimated_arrival: '3-5 business days'
        }
      });
    }

    // 2. Depósito desde cuenta bancaria
    if (transfer_type === 'deposit') {
      // En producción, usar Plaid o similar para vincular cuentas
      // Por ahora, crear payment intent pendiente

      const transfer = await base44.entities.Transaction.create({
        user_email: user.email,
        type: 'deposit',
        amount: amount,
        currency: 'USD',
        payment_method: 'bank_transfer',
        status: 'pending',
        reference: `bank_deposit_${Date.now()}`,
        description: `Deposit from bank account - ${description}`
      });

      return Response.json({
        success: true,
        transfer: {
          id: transfer.id,
          type: 'deposit',
          amount: amount,
          status: 'pending',
          instructions: 'Use the following account details to complete the transfer',
          account_details: {
            account_holder: 'JoltCab Inc',
            account_number: '****1234',
            routing_number: '****5678',
            reference: transfer.id
          },
          estimated_arrival: '1-3 business days'
        }
      });
    }

    return Response.json({ error: 'Invalid transfer type' }, { status: 400 });

  } catch (error) {
    console.error('Bank transfer error:', error);
    return Response.json({ 
      error: error.message || 'Failed to process bank transfer' 
    }, { status: 500 });
  }
});