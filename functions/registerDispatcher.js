import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * REGISTER DISPATCHER - Register new dispatcher account
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    
    const {
      full_name,
      email,
      phone,
      dispatcher_name,
      city,
      country
    } = await req.json();

    if (!full_name || !email || !phone || !dispatcher_name) {
      return Response.json({ 
        success: false,
        error: 'Missing required fields' 
      }, { status: 400 });
    }

    // Check if user exists
    const existingUsers = await base44.asServiceRole.entities.User.filter({ email });
    
    if (existingUsers && existingUsers.length > 0) {
      return Response.json({ 
        success: false,
        error: 'Email already registered' 
      }, { status: 400 });
    }

    // Create user account
    const newUser = await base44.asServiceRole.auth.createUser({
      email: email,
      password: 'TempPass123!', // Temporary password
      full_name: full_name,
      phone: phone,
      role: 'dispatcher',
      city: city,
      country: country,
      status: 'pending' // Pending approval
    });

    // Create dispatcher profile
    await base44.asServiceRole.entities.DispatcherProfile.create({
      user_email: email,
      dispatcher_name: dispatcher_name,
      coverage_cities: [city],
      commission_rate: 5,
      status: 'pending'
    });

    // Create wallet
    await base44.asServiceRole.entities.Wallet.create({
      user_email: email,
      balance: 0,
      currency: 'USD'
    });

    // Send welcome email
    await base44.asServiceRole.functions.invoke('sendEmail', {
      to: email,
      template_key: 'welcome_dispatcher',
      variables: {
        user_name: full_name,
        dispatcher_name: dispatcher_name
      }
    });

    return Response.json({ 
      success: true,
      message: 'Dispatcher registered successfully. Pending approval.'
    });

  } catch (error) {
    console.error('Register dispatcher error:', error);
    return Response.json({ 
      success: false,
      error: error.message || 'Registration failed' 
    }, { status: 500 });
  }
});