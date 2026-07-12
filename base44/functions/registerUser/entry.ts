import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

Deno.serve(async (req) => {
  if (req.method !== 'POST') {
    return Response.json({ error: 'Method not allowed' }, { status: 405 });
  }

  try {
    const base44 = createClientFromRequest(req);
    const userData = await req.json();

    console.log('📝 Registration attempt for:', userData.email);

    if (!userData.email || !userData.password || !userData.full_name || !userData.phone) {
      return Response.json({ 
        error: 'Missing required fields' 
      }, { status: 400 });
    }

    // Verificar si el usuario ya existe por email
    const existingUsers = await base44.asServiceRole.entities.User.filter({
      email: userData.email.toLowerCase().trim()
    });

    if (existingUsers && existingUsers.length > 0) {
      console.log('❌ User already exists');
      return Response.json({ 
        error: 'This email is already registered' 
      }, { status: 409 });
    }

    // ========================================
    // ANTI-DUPLICACIÓN: Verificar por teléfono
    // Un usuario no puede registrarse con un teléfono ya usado por otra cuenta
    // ========================================
    if (userData.phone) {
      const normalizedPhone = userData.phone.replace(/\D/g, '');
      const allUsers = await base44.asServiceRole.entities.User.list('-created_date', 500);

      for (const existingUser of allUsers) {
        if (existingUser.phone) {
          const existingPhone = existingUser.phone.replace(/\D/g, '');
          // Comparar últimos 10 dígitos (ignora código de país)
          if (existingPhone.length >= 10 && normalizedPhone.length >= 10) {
            if (existingPhone.slice(-10) === normalizedPhone.slice(-10)) {
              if (existingUser.email !== userData.email.toLowerCase().trim()) {
                console.log('❌ Phone already registered:', normalizedPhone);
                return Response.json({
                  error: 'Este número de teléfono ya está registrado en otra cuenta. No puedes crear cuentas duplicadas.',
                  rejection_code: 'PHONE_ALREADY_REGISTERED'
                }, { status: 409 });
              }
            }
          }
        }
      }

      // También verificar contra perfiles de conductor existentes
      const driversWithPhone = await base44.asServiceRole.entities.DriverProfile.filter({
        phone: userData.phone
      });

      for (const driver of driversWithPhone) {
        if (driver.user_email !== userData.email.toLowerCase().trim() && driver.registration_status !== 'deregistered') {
          console.log('❌ Phone matches existing driver profile:', driver.user_email);
          return Response.json({
            error: 'Este número de teléfono ya está asociado a un conductor registrado. No puedes crear cuentas duplicadas.',
            rejection_code: 'PHONE_MATCHES_DRIVER'
          }, { status: 409 });
        }
      }
    }

    // Crear el nuevo usuario
    const newUser = await base44.asServiceRole.entities.User.create({
      email: userData.email.toLowerCase().trim(),
      full_name: userData.full_name,
      phone: userData.phone,
      role: userData.role || 'user',
      password: userData.password, // Ya viene hasheado del frontend
      status: userData.status || 'active',
      is_verified: false
    });

    console.log('✅ User created:', newUser.email);

    return Response.json({ 
      success: true,
      user: {
        id: newUser.id,
        email: newUser.email,
        full_name: newUser.full_name,
        role: newUser.role
      }
    });

  } catch (error) {
    console.error('❌ Registration error:', error);
    return Response.json({ 
      error: error.message || 'Registration failed'
    }, { status: 500 });
  }
});