import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { identifier, password } = await req.json();

    console.log('🔐 Login attempt for:', identifier);

    if (!identifier || !password) {
      return Response.json({ 
        success: false, 
        error: 'Missing credentials' 
      }, { status: 400 });
    }

    // Search for user
    const searchIdentifier = identifier.includes('@') 
      ? identifier.toLowerCase().trim() 
      : identifier.trim();
    
    console.log('🔍 Searching for user:', searchIdentifier);
    
    const users = await base44.asServiceRole.entities.User.filter({
      $or: [
        { email: searchIdentifier },
        { phone: identifier.trim() }
      ]
    });

    console.log('📊 Users found:', users?.length || 0);

    if (!users || users.length === 0) {
      console.log('❌ User not found');
      return Response.json({ 
        success: false, 
        error: 'User not found' 
      }, { status: 404 });
    }

    const user = users[0];
    console.log('👤 User found:', user.email, 'Role:', user.role, 'Status:', user.status);

    // Check if user has a password
    if (!user.password) {
      console.log('❌ No password set (social login account)');
      return Response.json({ 
        success: false, 
        error: 'Social login account' 
      }, { status: 400 });
    }

    // Hash the provided password
    const encoder = new TextEncoder();
    const data = encoder.encode(password);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashedPassword = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');

    console.log('🔐 Password hash generated');
    console.log('🔑 Stored hash:', user.password?.substring(0, 10) + '...');
    console.log('🔑 Provided hash:', hashedPassword.substring(0, 10) + '...');

    // Verify password
    if (user.password !== hashedPassword) {
      console.log('❌ Password mismatch');
      return Response.json({ 
        success: false, 
        error: 'Invalid password' 
      }, { status: 401 });
    }

    console.log('✅ Password verified');

    // Check account status
    if (user.status === 'suspended') {
      console.log('❌ Account suspended');
      return Response.json({ 
        success: false, 
        error: 'Account suspended',
        status: 'suspended'
      }, { status: 403 });
    }

    if (user.status === 'pending') {
      console.log('⏳ Account pending');
      return Response.json({ 
        success: false, 
        error: 'Account pending verification',
        status: 'pending',
        email: user.email
      }, { status: 403 });
    }

    console.log('✅ Login successful');

    // Return success
    return Response.json({ 
      success: true,
      user: {
        email: user.email,
        full_name: user.full_name,
        role: user.role,
        status: user.status
      }
    });

  } catch (error) {
    console.error('❌ Authentication error:', error);
    return Response.json({ 
      success: false, 
      error: error.message 
    }, { status: 500 });
  }
});