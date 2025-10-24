import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';
import crypto from 'node:crypto';

/**
 * REGISTER PARTNER - Register new fleet owner/partner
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

    // Validation
    if (!first_name || !last_name || !email || !password) {
      return Response.json({
        success: false,
        error: 'Missing required fields'
      }, { status: 400 });
    }

    if (password.length < 6) {
      return Response.json({
        success: false,
        error: 'Password must be at least 6 characters'
      }, { status: 400 });
    }

    // Check if user already exists
    const existingUsers = await base44.asServiceRole.entities.User.filter({ email });
    if (existingUsers && existingUsers.length > 0) {
      return Response.json({
        success: false,
        error: 'User with this email already exists'
      }, { status: 400 });
    }

    // Generate referral code
    const referralCode = crypto.randomBytes(4).toString('hex').toUpperCase();

    // Create user account (this would use Base44's auth system)
    // For now, we'll create the user record directly
    const newUser = await base44.asServiceRole.entities.User.create({
      email,
      full_name: `${first_name} ${last_name}`,
      phone,
      role: 'partner',
      status: 'pending',
      is_verified: false,
      city: city_name,
      country: country_name
    });

    // Create partner profile
    const partnerProfile = await base44.asServiceRole.entities.PartnerProfile.create({
      user_email: email,
      first_name,
      last_name,
      partner_company_name: partner_company_name || `${first_name}'s Fleet`,
      phone,
      country: country_name,
      city: city_name,
      country_phone_code: country_phone_code || '+1',
      id_proof_url,
      status: 'pending',
      total_providers: 0,
      total_vehicles: 0,
      commission_rate: 15,
      referral_code: referralCode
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
          user_name: first_name,
          company_name: partner_company_name || `${first_name}'s Fleet`,
          referral_code: referralCode,
          app_name: 'JoltCab'
        }
      });
    } catch (emailError) {
      console.error('Error sending welcome email:', emailError);
      // Don't fail registration if email fails
    }

    // Notify admin
    try {
      await base44.asServiceRole.functions.invoke('notifyAdmin', {
        type: 'new_partner_registration',
        data: {
          partner_email: email,
          partner_name: `${first_name} ${last_name}`,
          company_name: partner_company_name,
          phone,
          city: city_name,
          country: country_name
        }
      });
    } catch (notifyError) {
      console.error('Error notifying admin:', notifyError);
    }

    return Response.json({
      success: true,
      message: 'Partner registration successful! Your account is pending approval.',
      data: {
        user_id: newUser.id,
        profile_id: partnerProfile.id,
        referral_code: referralCode,
        status: 'pending'
      }
    });

  } catch (error) {
    console.error('Partner registration error:', error);
    return Response.json({
      success: false,
      error: error.message || 'Registration failed'
    }, { status: 500 });
  }
});