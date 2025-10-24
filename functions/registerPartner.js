import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * REGISTER PARTNER - Complete partner/fleet owner registration
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    
    const {
      first_name,
      last_name,
      email,
      password,
      phone,
      partner_company_name,
      id_proof_url,
      country_id,
      city_id,
      country_name,
      city_name,
      country_code,
      country_phone_code,
      currency,
      currency_sign
    } = await req.json();

    // Validate required fields
    if (!first_name || !last_name || !email || !password) {
      return Response.json({ 
        error: 'Missing required fields' 
      }, { status: 400 });
    }

    if (password.length < 6) {
      return Response.json({ 
        error: 'Password must be at least 6 characters' 
      }, { status: 400 });
    }

    // Check if email already exists
    const existingUsers = await base44.asServiceRole.entities.User.filter({ email });
    if (existingUsers && existingUsers.length > 0) {
      return Response.json({ 
        error: 'Email already registered' 
      }, { status: 400 });
    }

    // Create user account
    const user = await base44.asServiceRole.entities.User.create({
      email,
      full_name: `${first_name} ${last_name}`,
      role: 'partner',
      phone: phone || '',
      city: city_name || '',
      country: country_name || '',
      status: 'pending',
      is_verified: false
    });

    // Create partner profile
    const partnerProfile = await base44.asServiceRole.entities.PartnerProfile.create({
      user_email: email,
      first_name,
      last_name,
      partner_company_name: partner_company_name || `${first_name} ${last_name} Fleet`,
      phone: phone || '',
      country: country_name || '',
      city: city_name || '',
      country_phone_code: country_phone_code || '',
      id_proof_url: id_proof_url || '',
      status: 'pending',
      total_providers: 0,
      commission_rate: 15 // Default 15% commission
    });

    // Create wallet for partner
    await base44.asServiceRole.entities.Wallet.create({
      user_email: email,
      balance: 0,
      currency: currency || 'USD'
    });

    // Send welcome email
    try {
      await base44.asServiceRole.functions.invoke('sendEmail', {
        to: email,
        template_key: 'welcome_partner',
        variables: {
          user_name: `${first_name} ${last_name}`,
          company_name: partner_company_name,
          app_name: 'JoltCab'
        }
      });
    } catch (emailError) {
      console.error('Failed to send welcome email:', emailError);
    }

    // Send verification email
    try {
      await base44.asServiceRole.functions.invoke('sendVerificationEmail', {
        email: email,
        user_name: `${first_name} ${last_name}`
      });
    } catch (verifyError) {
      console.error('Failed to send verification email:', verifyError);
    }

    // Notify admin
    try {
      await base44.asServiceRole.functions.invoke('notifyAdmin', {
        type: 'new_partner_registration',
        data: {
          name: `${first_name} ${last_name}`,
          company: partner_company_name,
          email,
          phone,
          city: city_name,
          country: country_name
        }
      });
    } catch (notifyError) {
      console.error('Failed to notify admin:', notifyError);
    }

    return Response.json({
      success: true,
      message: 'Partner registered successfully! Please check your email to verify your account.',
      user_id: user.id,
      partner_profile_id: partnerProfile.id
    });

  } catch (error) {
    console.error('Register partner error:', error);
    return Response.json({ 
      error: error.message || 'Registration failed' 
    }, { status: 500 });
  }
});