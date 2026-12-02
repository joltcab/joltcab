import { createClientFromRequest } from 'npm:@base44/sdk@0.8.38';

/**
 * REGISTER DRIVER - Convierte un usuario normal en driver
 * Actualiza el rol usando service role (admin privileges)
 * Valida anti-duplicación entre compañías (email, teléfono, nombre)
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    
    // Verificar que el usuario esté autenticado
    const user = await base44.auth.me();
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    console.log('🚗 [RegisterDriver] User requesting driver registration:', user.email);

    const payload = await req.json();
    const {
      // Driver profile data
      vehicle_make,
      vehicle_model,
      vehicle_year,
      vehicle_color,
      vehicle_plate,
      vehicle_seats,
      service_type_id,
      service_type_name,
      
      // Bank details
      bank_account_holder,
      bank_routing_number,
      bank_account_number,

      // Anti-duplicate fields
      phone,
      full_name,
      nationality,
      dual_nationality,
      tenant_id,
      government_id_verified = false,
    } = payload;

    // Validación básica
    if (!vehicle_make || !vehicle_model || !vehicle_year) {
      return Response.json({ 
        error: 'Missing required vehicle information' 
      }, { status: 400 });
    }

    if (!service_type_id) {
      return Response.json({ 
        error: 'Please select a service type' 
      }, { status: 400 });
    }

    if (!phone) {
      return Response.json({ 
        error: 'Phone number is required' 
      }, { status: 400 });
    }

    // ========================================
    // VALIDACIÓN ANTI-DUPLICACIÓN
    // ========================================
    console.log('🔍 [RegisterDriver] Running anti-duplicate validation...');

    const { data: validation } = await base44.asServiceRole.functions.invoke('validateDriverRegistration', {
      email: user.email,
      phone,
      full_name: full_name || user.full_name,
      nationality,
      dual_nationality,
      tenant_id,
      government_id_verified
    });

    if (!validation?.valid) {
      console.log('❌ [RegisterDriver] Validation rejected:', validation?.rejection_code);
      return Response.json({ 
        error: validation?.error || 'Registration validation failed',
        rejection_code: validation?.rejection_code,
        requires_identity_verification: validation?.requires_identity_verification || false,
        requires_address_verification: validation?.requires_address_verification || false,
        requires_proof_of_address: validation?.requires_proof_of_address || false,
        deregistration_required: validation?.deregistration_required || false
      }, { status: 409 });
    }

    console.log('✅ [RegisterDriver] Anti-duplicate validation passed');

    // PASO 1: Actualizar rol del usuario a "driver" usando SERVICE ROLE (admin privileges)
    try {
      const users = await base44.asServiceRole.entities.User.filter({
        email: user.email
      });

      if (!users[0]) {
        return Response.json({ error: 'User not found' }, { status: 404 });
      }

      console.log('📝 [RegisterDriver] Updating user role to driver...');
      
      await base44.asServiceRole.entities.User.update(users[0].id, {
        role: 'driver',
        status: 'pending' // El driver estará pendiente hasta que se aprueben sus documentos
      });

      console.log('✅ [RegisterDriver] User role updated to driver');

    } catch (roleError) {
      console.error('❌ [RegisterDriver] Error updating user role:', roleError);
      return Response.json({ 
        error: 'Failed to update user role',
        details: roleError.message 
      }, { status: 500 });
    }

    // PASO 2: Crear perfil de driver
    try {
      const existingProfiles = await base44.asServiceRole.entities.DriverProfile.filter({
        user_email: user.email
      });

      let driverProfile;

      if (existingProfiles[0]) {
        console.log('📝 [RegisterDriver] Updating existing driver profile...');
        driverProfile = await base44.asServiceRole.entities.DriverProfile.update(
          existingProfiles[0].id,
          {
            phone,
            full_name: full_name || user.full_name,
            nationality,
            dual_nationality,
            tenant_id,
            vehicle_make,
            vehicle_model,
            vehicle_year,
            vehicle_color,
            vehicle_plate,
            vehicle_seats: vehicle_seats || 4,
            service_type_id,
            service_type_name,
            bank_account_holder,
            bank_routing_number,
            bank_account_number,
            background_check_status: 'pending',
            is_online: false,
            identity_verified: government_id_verified,
            registration_status: government_id_verified ? 'pending_approval' : 'pending_identity',
          }
        );
      } else {
        console.log('➕ [RegisterDriver] Creating new driver profile...');
        driverProfile = await base44.asServiceRole.entities.DriverProfile.create({
          user_email: user.email,
          phone,
          full_name: full_name || user.full_name,
          nationality,
          dual_nationality,
          tenant_id,
          vehicle_make,
          vehicle_model,
          vehicle_year,
          vehicle_color,
          vehicle_plate,
          vehicle_seats: vehicle_seats || 4,
          service_type_id,
          service_type_name,
          bank_account_holder,
          bank_routing_number,
          bank_account_number,
          background_check_status: 'pending',
          is_online: false,
          rating: 5.0,
          total_trips: 0,
          identity_verified: government_id_verified,
          registration_status: government_id_verified ? 'pending_approval' : 'pending_identity',
        });
      }

      console.log('✅ [RegisterDriver] Driver profile created/updated:', driverProfile.id);

    } catch (profileError) {
      console.error('❌ [RegisterDriver] Error creating driver profile:', profileError);
      
      // Revertir el cambio de rol si falla la creación del perfil
      try {
        const users = await base44.asServiceRole.entities.User.filter({
          email: user.email
        });
        if (users[0]) {
          await base44.asServiceRole.entities.User.update(users[0].id, {
            role: 'user'
          });
        }
      } catch (revertError) {
        console.error('❌ [RegisterDriver] Error reverting role change:', revertError);
      }

      return Response.json({ 
        error: 'Failed to create driver profile',
        details: profileError.message 
      }, { status: 500 });
    }

    // PASO 3: Crear VerificationData si no existe
    try {
      const existingVerification = await base44.asServiceRole.entities.VerificationData.filter({
        user_email: user.email
      });

      if (!existingVerification[0]) {
        console.log('📝 [RegisterDriver] Creating verification data...');
        await base44.asServiceRole.entities.VerificationData.create({
          user_email: user.email,
          email_verified: false,
          phone_verified: false,
          selfie_verified: false,
          verification_status: 'pending'
        });
        console.log('✅ [RegisterDriver] Verification data created');
      }
    } catch (verificationError) {
      console.error('⚠️ [RegisterDriver] Error creating verification data:', verificationError);
      // No es crítico, continuamos
    }

    // PASO 4: Enviar notificación de bienvenida
    try {
      await base44.asServiceRole.functions.invoke('sendNotification', {
        user_email: user.email,
        type: 'info',
        title: '🎉 Welcome to JoltCab Drivers!',
        message: 'Your driver account has been created. Please upload your documents to get verified.',
        channels: ['push', 'email']
      });
      console.log('✅ [RegisterDriver] Welcome notification sent');
    } catch (notifError) {
      console.error('⚠️ [RegisterDriver] Error sending notification:', notifError);
      // No es crítico, continuamos
    }

    // PASO 5: Notificar a admin
    try {
      await base44.asServiceRole.functions.invoke('notifyAdmin', {
        title: '👤 New Driver Registration',
        message: `${user.full_name || user.email} has registered as a driver`,
        priority: 'medium'
      });
      console.log('✅ [RegisterDriver] Admin notified');
    } catch (adminNotifError) {
      console.error('⚠️ [RegisterDriver] Error notifying admin:', adminNotifError);
    }

    console.log('🎉 [RegisterDriver] Driver registration completed successfully');

    return Response.json({
      success: true,
      message: 'Driver registration successful! Please upload your documents to complete verification.',
      next_step: 'document_upload'
    });

  } catch (error) {
    console.error('❌ [RegisterDriver] Unexpected error:', error);
    return Response.json({ 
      error: 'Driver registration failed',
      details: error.message 
    }, { status: 500 });
  }
});