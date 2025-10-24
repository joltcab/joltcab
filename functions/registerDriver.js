import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * REGISTER DRIVER - Crear cuenta de conductor y perfil inicial
 * Usado solo en desarrollo/testing
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    
    const {
      email,
      full_name,
      phone,
      city,
      country,
      vehicle_make,
      vehicle_model,
      vehicle_year,
      vehicle_color,
      vehicle_plate,
      vehicle_seats,
      service_type_id,
      documents
    } = await req.json();

    // Validate required fields
    if (!email || !full_name || !phone) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Create user account
    const newUser = await base44.asServiceRole.auth.createUser({
      email: email,
      password: 'TempPass123!', // Temporary password - user should reset
      full_name: full_name,
      phone: phone,
      role: 'driver',
      city: city,
      country: country,
      status: 'pending'
    });

    // Create verification data
    await base44.asServiceRole.entities.VerificationData.create({
      user_email: email,
      email_verified: false,
      phone_verified: false,
      phone_number: phone,
      verification_status: 'pending'
    });

    // Create driver profile
    await base44.asServiceRole.entities.DriverProfile.create({
      user_email: email,
      vehicle_make: vehicle_make,
      vehicle_model: vehicle_model,
      vehicle_year: vehicle_year || '2020',
      vehicle_color: vehicle_color || 'Black',
      vehicle_plate: vehicle_plate,
      vehicle_seats: vehicle_seats || 4,
      service_type_id: service_type_id,
      background_check_status: 'pending',
      is_online: false,
      rating: 5.0,
      total_trips: 0
    });

    // Create wallet
    await base44.asServiceRole.entities.Wallet.create({
      user_email: email,
      balance: 0,
      currency: 'USD'
    });

    // Upload documents if provided
    if (documents) {
      for (const [docType, file] of Object.entries(documents)) {
        if (file) {
          try {
            const { file_url } = await base44.integrations.Core.UploadFile({ file });
            
            await base44.asServiceRole.entities.Document.create({
              user_email: email,
              document_type: docType,
              file_url: file_url,
              status: 'pending'
            });
          } catch (uploadError) {
            console.error(`Error uploading ${docType}:`, uploadError);
          }
        }
      }
    }

    // Send welcome email
    await base44.asServiceRole.functions.invoke('sendEmail', {
      template_key: 'welcome_driver',
      to: email,
      variables: {
        driver_name: full_name,
        temp_password: 'TempPass123!',
        verification_url: `${Deno.env.get('BASE_URL')}/pages/VerificationPending`
      }
    });

    // Notify admins
    await base44.asServiceRole.functions.invoke('notifyAdmin', {
      title: 'New Driver Registration',
      message: `${full_name} (${email}) has registered as a driver`,
      action_url: '/pages/AdminPanel?tab=providers'
    });

    return Response.json({
      success: true,
      message: 'Driver registered successfully',
      user_email: email,
      next_step: 'verification_pending'
    });

  } catch (error) {
    console.error('Register driver error:', error);
    return Response.json({ 
      error: error.message || 'Registration failed' 
    }, { status: 500 });
  }
});