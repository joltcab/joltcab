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
      password,
      phone,
      dispatcher_name,
      city,
      country
    } = await req.json();

    console.log('📝 [registerDispatcher] Received data:', { 
      full_name, 
      email, 
      phone, 
      dispatcher_name, 
      city, 
      country 
    });

    // Validaciones
    if (!full_name || !email || !phone || !dispatcher_name) {
      return Response.json({ 
        success: false,
        error: 'Missing required fields: full_name, email, phone, dispatcher_name' 
      }, { status: 400 });
    }

    if (!password || password.length < 6) {
      return Response.json({ 
        success: false,
        error: 'Password must be at least 6 characters' 
      }, { status: 400 });
    }

    if (!country) {
      return Response.json({ 
        success: false,
        error: 'Country is required' 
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
    console.log('👤 [registerDispatcher] Creating user...');
    const newUser = await base44.asServiceRole.auth.createUser({
      email: email,
      password: password,
      full_name: full_name,
      phone: phone,
      role: 'dispatcher',
      city: city || '',
      country: country,
      status: 'pending'
    });

    console.log('✅ [registerDispatcher] User created:', newUser.email);

    // Create dispatcher profile
    console.log('📋 [registerDispatcher] Creating dispatcher profile...');
    await base44.asServiceRole.entities.DispatcherProfile.create({
      user_email: email,
      dispatcher_name: dispatcher_name,
      coverage_cities: city ? [city] : [],
      commission_rate: 5,
      status: 'pending'
    });

    console.log('✅ [registerDispatcher] Dispatcher profile created');

    // Create wallet
    console.log('💰 [registerDispatcher] Creating wallet...');
    await base44.asServiceRole.entities.Wallet.create({
      user_email: email,
      balance: 0,
      currency: 'USD'
    });

    console.log('✅ [registerDispatcher] Wallet created');

    // Send welcome email (optional - don't fail if it doesn't work)
    try {
      await base44.asServiceRole.functions.invoke('sendEmail', {
        to: email,
        template_key: 'welcome_dispatcher',
        variables: {
          user_name: full_name,
          dispatcher_name: dispatcher_name
        }
      });
      console.log('📧 [registerDispatcher] Welcome email sent');
    } catch (emailError) {
      console.warn('⚠️ [registerDispatcher] Email failed (non-critical):', emailError.message);
    }

    return Response.json({ 
      success: true,
      message: 'Dispatcher registered successfully. Pending approval.',
      data: {
        email: email,
        full_name: full_name,
        status: 'pending'
      }
    });

  } catch (error) {
    console.error('❌ [registerDispatcher] Error:', error);
    return Response.json({ 
      success: false,
      error: error.message || 'Registration failed' 
    }, { status: 500 });
  }
});