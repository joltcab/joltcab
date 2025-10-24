import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * REGISTER DRIVER - Crear cuenta de conductor y perfil inicial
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

    console.log('🚗 Starting driver registration for:', email);

    // Validate required fields
    if (!email || !full_name || !phone) {
      return Response.json({ 
        success: false,
        error: 'Missing required fields: email, full_name, phone' 
      }, { status: 400 });
    }

    if (!vehicle_make || !vehicle_model || !vehicle_plate) {
      return Response.json({ 
        success: false,
        error: 'Missing required vehicle information' 
      }, { status: 400 });
    }

    // Check if user already exists
    const existingUsers = await base44.asServiceRole.entities.User.filter({ email: email });
    let userId = null;

    if (existingUsers && existingUsers.length > 0) {
      console.log('✅ User already exists:', email);
      userId = existingUsers[0].id;
      
      // Update to driver role if not already
      if (existingUsers[0].role !== 'driver') {
        await base44.asServiceRole.entities.User.update(userId, {
          role: 'driver',
          full_name: full_name,
          phone: phone,
          city: city,
          country: country,
          status: 'pending'
        });
      }
    } else {
      console.log('📝 Creating new user account...');
      // Create user account with service role
      try {
        const newUser = await base44.asServiceRole.auth.createUser({
          email: email,
          password: 'TempPass123!', // Temporary password
          full_name: full_name,
          phone: phone,
          role: 'driver',
          city: city,
          country: country,
          status: 'pending'
        });
        userId = newUser.id;
        console.log('✅ User created:', userId);
      } catch (createError) {
        console.error('❌ Error creating user:', createError);
        return Response.json({ 
          success: false,
          error: `Failed to create user account: ${createError.message}` 
        }, { status: 500 });
      }
    }

    // Create or update verification data
    console.log('📝 Creating verification data...');
    const existingVerification = await base44.asServiceRole.entities.VerificationData.filter({ 
      user_email: email 
    });

    if (existingVerification && existingVerification.length > 0) {
      await base44.asServiceRole.entities.VerificationData.update(existingVerification[0].id, {
        phone_number: phone,
        verification_status: 'pending'
      });
    } else {
      await base44.asServiceRole.entities.VerificationData.create({
        user_email: email,
        email_verified: false,
        phone_verified: false,
        phone_number: phone,
        verification_status: 'pending'
      });
    }

    // Create or update driver profile
    console.log('📝 Creating driver profile...');
    const existingProfile = await base44.asServiceRole.entities.DriverProfile.filter({ 
      user_email: email 
    });

    const profileData = {
      user_email: email,
      vehicle_make: vehicle_make,
      vehicle_model: vehicle_model,
      vehicle_year: vehicle_year?.toString() || '2020',
      vehicle_color: vehicle_color || 'Black',
      vehicle_plate: vehicle_plate,
      vehicle_seats: vehicle_seats || 4,
      service_type_id: service_type_id,
      background_check_status: 'pending',
      is_online: false,
      rating: 5.0,
      total_trips: 0
    };

    if (existingProfile && existingProfile.length > 0) {
      await base44.asServiceRole.entities.DriverProfile.update(existingProfile[0].id, profileData);
    } else {
      await base44.asServiceRole.entities.DriverProfile.create(profileData);
    }

    // Create wallet if doesn't exist
    console.log('💰 Creating wallet...');
    const existingWallet = await base44.asServiceRole.entities.Wallet.filter({ 
      user_email: email 
    });

    if (!existingWallet || existingWallet.length === 0) {
      await base44.asServiceRole.entities.Wallet.create({
        user_email: email,
        balance: 0,
        currency: 'USD'
      });
    }

    // Upload documents if provided
    if (documents) {
      console.log('📄 Uploading documents...');
      for (const [docType, fileUrl] of Object.entries(documents)) {
        if (fileUrl && docType !== 'selfie') {
          try {
            // Check if document already exists
            const existingDoc = await base44.asServiceRole.entities.Document.filter({
              user_email: email,
              document_type: docType
            });

            if (existingDoc && existingDoc.length > 0) {
              await base44.asServiceRole.entities.Document.update(existingDoc[0].id, {
                file_url: fileUrl,
                status: 'pending',
                rejection_reason: null
              });
            } else {
              await base44.asServiceRole.entities.Document.create({
                user_email: email,
                document_type: docType,
                file_url: fileUrl,
                status: 'pending'
              });
            }
            console.log(`✅ Uploaded ${docType}`);
          } catch (uploadError) {
            console.error(`⚠️ Error uploading ${docType}:`, uploadError);
          }
        }
      }

      // Upload selfie separately as selfie_with_id
      if (documents.selfie) {
        try {
          const existingDoc = await base44.asServiceRole.entities.Document.filter({
            user_email: email,
            document_type: 'selfie_with_id'
          });

          if (existingDoc && existingDoc.length > 0) {
            await base44.asServiceRole.entities.Document.update(existingDoc[0].id, {
              file_url: documents.selfie,
              status: 'pending',
              rejection_reason: null
            });
          } else {
            await base44.asServiceRole.entities.Document.create({
              user_email: email,
              document_type: 'selfie_with_id',
              file_url: documents.selfie,
              status: 'pending'
            });
          }
          console.log('✅ Uploaded selfie');
        } catch (error) {
          console.error('⚠️ Error uploading selfie:', error);
        }
      }
    }

    // Send welcome email
    console.log('📧 Sending welcome email...');
    try {
      await base44.asServiceRole.functions.invoke('sendEmail', {
        template_key: 'welcome_driver',
        to: email,
        variables: {
          driver_name: full_name,
          temp_password: 'TempPass123!',
          login_url: `${Deno.env.get('BASE_URL') || 'https://app.base44.com'}/login`
        }
      });
    } catch (emailError) {
      console.error('⚠️ Error sending email:', emailError);
      // Don't fail registration if email fails
    }

    // Notify admins
    console.log('🔔 Notifying admins...');
    try {
      await base44.asServiceRole.functions.invoke('notifyAdmin', {
        title: 'New Driver Registration',
        message: `${full_name} (${email}) has registered as a driver and submitted documents for verification.`,
        action_url: '/pages/AdminPanel?tab=providers'
      });
    } catch (notifyError) {
      console.error('⚠️ Error notifying admin:', notifyError);
    }

    console.log('✅ Driver registration complete!');

    return Response.json({
      success: true,
      message: 'Driver registered successfully! Please check your email for login credentials.',
      user_email: email,
      temp_password: 'TempPass123!',
      next_step: 'verification_pending'
    });

  } catch (error) {
    console.error('❌ Register driver error:', error);
    return Response.json({ 
      success: false,
      error: error.message || 'Registration failed. Please try again.' 
    }, { status: 500 });
  }
});