import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * CREATE TEST USERS - Crear usuarios de prueba para testing
 * 
 * Crea usuarios para todos los roles:
 * - Passenger (user)
 * - Driver
 * - Corporate
 * - Hotel
 * - Dispatcher
 * - Admin
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    // Verificar que el usuario actual es admin
    const currentUser = await base44.auth.me();
    if (!currentUser || currentUser.role !== 'admin') {
      return Response.json({ 
        error: 'Only admin can create test users' 
      }, { status: 403 });
    }

    const testUsers = [];
    const password = 'Test123!'; // Contraseña temporal para todos

    // =============================================
    // 1. CREAR PASAJERO DE PRUEBA
    // =============================================
    try {
      const passengerEmail = 'passenger@test.joltcab.net';
      
      const passenger = await base44.asServiceRole.auth.createUser({
        email: passengerEmail,
        password: password,
        full_name: 'John Passenger',
        role: 'user'
      });

      // Crear verificación
      await base44.asServiceRole.entities.VerificationData.create({
        user_email: passengerEmail,
        email_verified: true,
        phone_verified: true,
        phone_number: '+15551234567',
        verification_status: 'verified'
      });

      // Crear wallet
      await base44.asServiceRole.entities.Wallet.create({
        user_email: passengerEmail,
        balance: 100.00,
        currency: 'USD'
      });

      testUsers.push({
        role: 'Passenger',
        email: passengerEmail,
        password: password,
        status: 'created'
      });
    } catch (error) {
      testUsers.push({
        role: 'Passenger',
        email: 'passenger@test.joltcab.net',
        password: password,
        status: `error: ${error.message}`
      });
    }

    // =============================================
    // 2. CREAR CONDUCTOR DE PRUEBA
    // =============================================
    try {
      const driverEmail = 'driver@test.joltcab.net';
      
      await base44.asServiceRole.auth.createUser({
        email: driverEmail,
        password: password,
        full_name: 'Mike Driver',
        role: 'driver'
      });

      // Crear verificación
      await base44.asServiceRole.entities.VerificationData.create({
        user_email: driverEmail,
        email_verified: true,
        phone_verified: true,
        phone_number: '+15559876543',
        selfie_verified: true,
        verification_status: 'verified'
      });

      // Obtener un service type
      const serviceTypes = await base44.asServiceRole.entities.ServiceType.filter({ business_status: true });
      const serviceType = serviceTypes[0];

      // Crear perfil de conductor
      await base44.asServiceRole.entities.DriverProfile.create({
        user_email: driverEmail,
        vehicle_make: 'Toyota',
        vehicle_model: 'Camry',
        vehicle_year: '2022',
        vehicle_color: 'Black',
        vehicle_plate: 'TEST123',
        vehicle_seats: 4,
        service_type_id: serviceType?.id,
        service_type_name: serviceType?.name || 'Standard',
        background_check_status: 'approved',
        is_online: false,
        current_lat: 33.7490,
        current_lng: -84.3880,
        rating: 4.8,
        total_trips: 0
      });

      // Crear wallet
      await base44.asServiceRole.entities.Wallet.create({
        user_email: driverEmail,
        balance: 250.00,
        currency: 'USD'
      });

      testUsers.push({
        role: 'Driver',
        email: driverEmail,
        password: password,
        status: 'created'
      });
    } catch (error) {
      testUsers.push({
        role: 'Driver',
        email: 'driver@test.joltcab.net',
        password: password,
        status: `error: ${error.message}`
      });
    }

    // =============================================
    // 3. CREAR CUENTA CORPORATIVA DE PRUEBA
    // =============================================
    try {
      const corporateEmail = 'corporate@test.joltcab.net';
      
      await base44.asServiceRole.auth.createUser({
        email: corporateEmail,
        password: password,
        full_name: 'Sarah Corporate Manager',
        role: 'corporate'
      });

      await base44.asServiceRole.entities.CorporateProfile.create({
        user_email: corporateEmail,
        company_name: 'Test Corporation Inc',
        contact_name: 'Sarah Corporate Manager',
        company_phone: '+15551112222',
        employee_count: 150,
        status: 'active'
      });

      await base44.asServiceRole.entities.Wallet.create({
        user_email: corporateEmail,
        balance: 5000.00,
        currency: 'USD'
      });

      testUsers.push({
        role: 'Corporate',
        email: corporateEmail,
        password: password,
        status: 'created'
      });
    } catch (error) {
      testUsers.push({
        role: 'Corporate',
        email: 'corporate@test.joltcab.net',
        password: password,
        status: `error: ${error.message}`
      });
    }

    // =============================================
    // 4. CREAR HOTEL DE PRUEBA
    // =============================================
    try {
      const hotelEmail = 'hotel@test.joltcab.net';
      
      await base44.asServiceRole.auth.createUser({
        email: hotelEmail,
        password: password,
        full_name: 'Hotel Manager',
        role: 'hotel'
      });

      await base44.asServiceRole.entities.HotelProfile.create({
        user_email: hotelEmail,
        hotel_name: 'Grand Test Hotel',
        contact_name: 'Hotel Manager',
        hotel_phone: '+15553334444',
        address: '123 Test Street, Atlanta, GA',
        star_rating: 5,
        status: 'active'
      });

      await base44.asServiceRole.entities.Wallet.create({
        user_email: hotelEmail,
        balance: 3000.00,
        currency: 'USD'
      });

      testUsers.push({
        role: 'Hotel',
        email: hotelEmail,
        password: password,
        status: 'created'
      });
    } catch (error) {
      testUsers.push({
        role: 'Hotel',
        email: 'hotel@test.joltcab.net',
        password: password,
        status: `error: ${error.message}`
      });
    }

    // =============================================
    // 5. CREAR DISPATCHER DE PRUEBA
    // =============================================
    try {
      const dispatcherEmail = 'dispatcher@test.joltcab.net';
      
      await base44.asServiceRole.auth.createUser({
        email: dispatcherEmail,
        password: password,
        full_name: 'Dispatch Coordinator',
        role: 'dispatcher'
      });

      await base44.asServiceRole.entities.DispatcherProfile.create({
        user_email: dispatcherEmail,
        dispatcher_name: 'Test Dispatch Center',
        coverage_cities: ['Atlanta', 'Decatur'],
        total_dispatched: 0,
        status: 'active'
      });

      await base44.asServiceRole.entities.Wallet.create({
        user_email: dispatcherEmail,
        balance: 1500.00,
        currency: 'USD'
      });

      testUsers.push({
        role: 'Dispatcher',
        email: dispatcherEmail,
        password: password,
        status: 'created'
      });
    } catch (error) {
      testUsers.push({
        role: 'Dispatcher',
        email: 'dispatcher@test.joltcab.net',
        password: password,
        status: `error: ${error.message}`
      });
    }

    // =============================================
    // 6. CREAR ADMIN DE PRUEBA
    // =============================================
    try {
      const adminEmail = 'admin@test.joltcab.net';
      
      await base44.asServiceRole.auth.createUser({
        email: adminEmail,
        password: password,
        full_name: 'Test Admin',
        role: 'admin'
      });

      testUsers.push({
        role: 'Admin',
        email: adminEmail,
        password: password,
        status: 'created'
      });
    } catch (error) {
      testUsers.push({
        role: 'Admin',
        email: 'admin@test.joltcab.net',
        password: password,
        status: `error: ${error.message}`
      });
    }

    // =============================================
    // RESUMEN
    // =============================================
    return Response.json({
      success: true,
      message: 'Test users created successfully',
      users: testUsers,
      instructions: {
        login_url: 'Use Base44 login system',
        default_password: password,
        note: 'All users have verified accounts and wallets with test balance'
      }
    });

  } catch (error) {
    console.error('Create test users error:', error);
    return Response.json({ 
      error: error.message 
    }, { status: 500 });
  }
});