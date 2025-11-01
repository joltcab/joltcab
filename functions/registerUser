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

    // Verificar si el usuario ya existe
    const existingUsers = await base44.asServiceRole.entities.User.filter({
      email: userData.email.toLowerCase().trim()
    });

    if (existingUsers && existingUsers.length > 0) {
      console.log('❌ User already exists');
      return Response.json({ 
        error: 'This email is already registered' 
      }, { status: 409 });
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