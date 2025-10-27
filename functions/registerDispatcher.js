import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * REGISTER DISPATCHER - Register new dispatcher account
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    
    const body = await req.json();
    console.log('📥 [registerDispatcher] RAW REQUEST BODY:', JSON.stringify(body));

    const {
      full_name,
      email,
      password,
      phone,
      dispatcher_name,
      city,
      country
    } = body;

    console.log('📝 [registerDispatcher] Parsed data:', { 
      full_name, 
      email, 
      phone: phone ? 'PROVIDED' : 'MISSING',
      password: password ? 'PROVIDED' : 'MISSING',
      dispatcher_name, 
      city, 
      country 
    });

    // Validaciones detalladas
    if (!full_name) {
      console.error('❌ Missing full_name');
      return Response.json({ 
        success: false,
        error: 'Full name is required' 
      }, { status: 400 });
    }

    if (!email) {
      console.error('❌ Missing email');
      return Response.json({ 
        success: false,
        error: 'Email is required' 
      }, { status: 400 });
    }

    if (!phone) {
      console.error('❌ Missing phone');
      return Response.json({ 
        success: false,
        error: 'Phone number is required' 
      }, { status: 400 });
    }

    if (!dispatcher_name) {
      console.error('❌ Missing dispatcher_name');
      return Response.json({ 
        success: false,
        error: 'Dispatcher name is required' 
      }, { status: 400 });
    }

    if (!password) {
      console.error('❌ Missing password');
      return Response.json({ 
        success: false,
        error: 'Password is required' 
      }, { status: 400 });
    }

    if (password.length < 6) {
      console.error('❌ Password too short');
      return Response.json({ 
        success: false,
        error: 'Password must be at least 6 characters' 
      }, { status: 400 });
    }

    if (!country) {
      console.error('❌ Missing country');
      return Response.json({ 
        success: false,
        error: 'Country is required' 
      }, { status: 400 });
    }

    // Check if user exists
    console.log('🔍 [registerDispatcher] Checking if user exists...');
    const existingUsers = await base44.asServiceRole.entities.User.filter({ email });
    
    if (existingUsers && existingUsers.length > 0) {
      console.error('❌ Email already registered');
      return Response.json({ 
        success: false,
        error: 'Email already registered' 
      }, { status: 400 });
    }

    // Create user account (MÉTODO CORRECTO)
    console.log('👤 [registerDispatcher] Creating user account...');
    try {
      const newUser = await base44.asServiceRole.entities.User.create({
        email: email,
        full_name: full_name,
        phone: phone,
        role: 'dispatcher',
        city: city || '',
        country: country,
        status: 'pending',
        is_verified: false
      });
      console.log('✅ [registerDispatcher] User created:', newUser.email);
    } catch (userError) {
      console.error('❌ [registerDispatcher] Error creating user:', userError);
      throw new Error(`Failed to create user: ${userError.message}`);
    }

    // Create dispatcher profile
    console.log('📋 [registerDispatcher] Creating dispatcher profile...');
    try {
      await base44.asServiceRole.entities.DispatcherProfile.create({
        user_email: email,
        dispatcher_name: dispatcher_name,
        coverage_cities: city ? [city] : [],
        commission_rate: 5,
        status: 'pending'
      });
      console.log('✅ [registerDispatcher] Dispatcher profile created');
    } catch (profileError) {
      console.error('❌ [registerDispatcher] Error creating profile:', profileError);
      throw new Error(`Failed to create dispatcher profile: ${profileError.message}`);
    }

    // Create wallet
    console.log('💰 [registerDispatcher] Creating wallet...');
    try {
      await base44.asServiceRole.entities.Wallet.create({
        user_email: email,
        balance: 0,
        currency: 'USD'
      });
      console.log('✅ [registerDispatcher] Wallet created');
    } catch (walletError) {
      console.error('❌ [registerDispatcher] Error creating wallet:', walletError);
      // No throw, wallet is not critical
    }

    // Send welcome email (optional)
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
    console.error('❌ [registerDispatcher] FATAL ERROR:', error);
    console.error('❌ Stack:', error.stack);
    return Response.json({ 
      success: false,
      error: error.message || 'Registration failed' 
    }, { status: 500 });
  }
});