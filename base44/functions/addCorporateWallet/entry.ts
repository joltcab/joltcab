import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'corporate' && user.role !== 'admin') {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { user_email, amount } = await req.json();
    if (!user_email || !amount || amount <= 0) {
      return Response.json({ error: 'Invalid parameters' }, { status: 400 });
    }

    const wallets = await base44.asServiceRole.entities.Wallet.filter({ user_email });

    if (wallets.length > 0) {
      const wallet = wallets[0];
      const newBalance = (wallet.balance || 0) + amount;
      await base44.asServiceRole.entities.Wallet.update(wallet.id, { balance: newBalance });
      return Response.json({ success: true, balance: newBalance, message: 'Wallet updated successfully' });
    }

    await base44.asServiceRole.entities.Wallet.create({ user_email, balance: amount, currency: 'USD' });
    return Response.json({ success: true, balance: amount, message: 'Wallet created successfully' });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});