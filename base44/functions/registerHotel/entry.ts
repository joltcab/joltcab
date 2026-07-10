import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * REGISTER HOTEL - Complete hotel registration with user creation
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    
    const {
      hotel_name,
      email,
      password,
      phone,
      contact_name,
      address,
      country_id,
      city_id,
      country_name,
      city_name,
      country_code,
      latitude,
      longitude,
      currency,
      currency_sign
    } = await req.json();

    // Validate required fields
    if (!hotel_name || !email || !password || !country_id || !city_id) {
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
    // Note: In production with Base44, you'd use their signup API
    // For now, we create the user directly
    const user = await base44.asServiceRole.entities.User.create({
      email,
      full_name: contact_name || hotel_name,
      role: 'hotel',
      phone: phone || '',
      city: city_name || '',
      country: country_name || '',
      status: 'pending', // Pending verification
      is_verified: false
    });

    // Create hotel profile
    const hotelProfile = await base44.asServiceRole.entities.HotelProfile.create({
      user_email: email,
      hotel_name,
      contact_name: contact_name || hotel_name,
      hotel_phone: phone || '',
      address: address || '',
      status: 'pending',
      star_rating: 0,
      commission_rate: 10 // Default 10% commission
    });

    // Send welcome email
    try {
      await base44.asServiceRole.functions.invoke('sendEmail', {
        to: email,
        template_key: 'welcome_hotel',
        variables: {
          user_name: contact_name || hotel_name,
          hotel_name: hotel_name,
          app_name: 'JoltCab'
        }
      });
    } catch (emailError) {
      console.error('Failed to send welcome email:', emailError);
      // Continue anyway
    }

    // Send verification email
    try {
      await base44.asServiceRole.functions.invoke('sendVerificationEmail', {
        email: email,
        user_name: contact_name || hotel_name
      });
    } catch (verifyError) {
      console.error('Failed to send verification email:', verifyError);
    }

    // Notify admin of new hotel registration
    try {
      await base44.asServiceRole.functions.invoke('notifyAdmin', {
        type: 'new_hotel_registration',
        data: {
          hotel_name,
          contact_name,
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
      message: 'Hotel registered successfully! Please check your email to verify your account.',
      user_id: user.id,
      hotel_profile_id: hotelProfile.id
    });

  } catch (error) {
    console.error('Register hotel error:', error);
    return Response.json({ 
      error: error.message || 'Registration failed' 
    }, { status: 500 });
  }
});