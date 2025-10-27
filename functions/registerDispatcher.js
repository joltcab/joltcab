import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * REGISTER DISPATCHER - Invita al dispatcher y crea su perfil
 * El usuario se creará automáticamente cuando acepte la invitación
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
      phone, 
      dispatcher_name, 
      city, 
      country 
    });

    // Validaciones
    if (!full_name || !email || !phone || !dispatcher_name || !country) {
      return Response.json({ 
        success: false,
        error: 'Missing required fields' 
      }, { status: 400 });
    }

    // Check if dispatcher profile already exists
    console.log('🔍 [registerDispatcher] Checking if dispatcher exists...');
    const existingProfiles = await base44.asServiceRole.entities.DispatcherProfile.filter({ 
      user_email: email 
    });
    
    if (existingProfiles && existingProfiles.length > 0) {
      console.error('❌ Dispatcher already registered');
      return Response.json({ 
        success: false,
        error: 'Dispatcher already registered with this email' 
      }, { status: 400 });
    }

    // Create dispatcher profile (el User se creará cuando haga login)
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

    // Send invitation email with credentials
    try {
      await base44.asServiceRole.integrations.Core.SendEmail({
        from_name: 'JoltCab',
        to: email,
        subject: '🎉 Welcome to JoltCab - Dispatcher Account Created',
        body: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: linear-gradient(135deg, #15B46A 0%, #0F9456 100%); padding: 30px; text-align: center;">
              <h1 style="color: white; margin: 0;">Welcome to JoltCab!</h1>
            </div>
            <div style="background: white; padding: 30px; border: 1px solid #ddd;">
              <p style="font-size: 16px; color: #333;">Hi ${full_name},</p>
              <p style="color: #666;">Your dispatcher account has been created successfully!</p>
              
              <div style="background: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <p style="margin: 0; color: #333;"><strong>Dispatcher Name:</strong> ${dispatcher_name}</p>
                <p style="margin: 10px 0 0 0; color: #333;"><strong>Email:</strong> ${email}</p>
                <p style="margin: 10px 0 0 0; color: #333;"><strong>Phone:</strong> ${phone}</p>
                <p style="margin: 10px 0 0 0; color: #333;"><strong>Country:</strong> ${country}</p>
                <p style="margin: 10px 0 0 0; color: #333;"><strong>Status:</strong> Pending Approval</p>
              </div>

              <p style="color: #666;">Please wait for admin approval. You will receive another email when your account is activated.</p>
              
              <div style="text-align: center; margin: 30px 0;">
                <a href="https://joltcab.net/dispatcherdashboard" style="background: #15B46A; color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; display: inline-block; font-weight: bold;">
                  Go to Dashboard
                </a>
              </div>

              <p style="color: #999; font-size: 12px; margin-top: 30px; border-top: 1px solid #ddd; padding-top: 20px;">
                JoltCab Dispatcher System<br>
                If you didn't request this account, please ignore this email.
              </p>
            </div>
          </div>
        `
      });
      console.log('📧 [registerDispatcher] Welcome email sent');
    } catch (emailError) {
      console.warn('⚠️ [registerDispatcher] Email failed (non-critical):', emailError.message);
    }

    return Response.json({ 
      success: true,
      message: 'Dispatcher registered successfully. Pending admin approval.',
      data: {
        email: email,
        full_name: full_name,
        dispatcher_name: dispatcher_name,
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