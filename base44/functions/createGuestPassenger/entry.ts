import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * CREATE GUEST PASSENGER - Crear pasajero temporal para dispatcher
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { phone, name } = await req.json();

    if (!phone) {
      return Response.json({ error: 'Phone required' }, { status: 400 });
    }

    // Check if user exists with this phone
    const users = await base44.asServiceRole.entities.User.filter({});
    const existingUser = users.find(u => u.phone === phone);

    if (existingUser) {
      return Response.json({ 
        success: true, 
        email: existingUser.email,
        existing: true
      });
    }

    // Create guest email
    const guestEmail = `guest_${phone.replace(/[^0-9]/g, '')}@joltcab.com`;

    // Create guest user
    const newUser = await base44.asServiceRole.auth.createUser({
      email: guestEmail,
      password: 'GuestTemp123!',
      full_name: name || `Guest ${phone}`,
      phone: phone,
      role: 'user',
      status: 'active'
    });

    // Create wallet
    await base44.asServiceRole.entities.Wallet.create({
      user_email: guestEmail,
      balance: 0,
      currency: 'USD'
    });

    return Response.json({ 
      success: true, 
      email: guestEmail,
      existing: false
    });

  } catch (error) {
    console.error('Create guest passenger error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});