import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * SEED COMPLETE TEST DATA
 * 
 * Creates a realistic test environment with:
 * - 20 Passengers
 * - 15 Drivers (various service types)
 * - 3 Corporate accounts
 * - 2 Hotels
 * - 2 Dispatchers
 * - 100+ Historical trips
 * - Payment transactions
 * - Reviews & ratings
 * - Promo codes
 * - Notifications
 * 
 * ⚠️ ONLY RUN IN DEVELOPMENT/STAGING
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    
    // Verify admin access
    const user = await base44.auth.me();
    if (!user || user.role !== 'admin') {
      return Response.json({ error: 'Admin access required' }, { status: 403 });
    }

    const { environment } = await req.json();

    // Safety check
    if (environment === 'production') {
      return Response.json({ 
        error: 'Cannot seed test data in production!' 
      }, { status: 400 });
    }

    const results = {
      users: [],
      drivers: [],
      corporates: [],
      hotels: [],
      dispatchers: [],
      trips: [],
      transactions: [],
      reviews: [],
      promo_codes: [],
      notifications: []
    };

    // ==========================================
    // 1. CREATE TEST USERS (PASSENGERS)
    // ==========================================
    console.log('Creating test passengers...');
    
    const passengerNames = [
      'John Smith', 'Maria Garcia', 'James Johnson', 'Sarah Williams',
      'Michael Brown', 'Emily Davis', 'David Miller', 'Emma Wilson',
      'Robert Moore', 'Olivia Taylor', 'William Anderson', 'Sophia Thomas',
      'Richard Jackson', 'Isabella White', 'Joseph Harris', 'Mia Martin',
      'Charles Thompson', 'Charlotte Garcia', 'Thomas Martinez', 'Amelia Robinson'
    ];

    for (let i = 0; i < passengerNames.length; i++) {
      const name = passengerNames[i];
      const email = `passenger${i + 1}@test.com`;
      const [firstName, lastName] = name.split(' ');

      try {
        // Create user in Base44 auth
        const newUser = await base44.asServiceRole.auth.createUser({
          email,
          password: 'Test123!',
          full_name: name,
          role: 'user'
        });

        // Create verification data
        await base44.asServiceRole.entities.VerificationData.create({
          user_email: email,
          email_verified: true,
          phone_verified: true,
          phone_number: `+1555000${String(i).padStart(4, '0')}`,
          verification_status: 'verified'
        });

        // Create wallet
        await base44.asServiceRole.entities.Wallet.create({
          user_email: email,
          balance: Math.random() * 100,
          currency: 'USD'
        });

        results.users.push({ email, name });
      } catch (error) {
        console.error(`Failed to create passenger ${email}:`, error.message);
      }
    }

    // ==========================================
    // 2. CREATE TEST DRIVERS
    // ==========================================
    console.log('Creating test drivers...');

    const driverNames = [
      'Alex Rodriguez', 'Marcus Johnson', 'David Chen', 'Carlos Martinez',
      'Kevin Patel', 'Mohammed Ali', 'Juan Gonzalez', 'Victor Kim',
      'Antonio Lopez', 'Ahmed Hassan', 'Luis Hernandez', 'Raj Singh',
      'Pablo Morales', 'Wei Zhang', 'Gabriel Torres'
    ];

    const vehicleMakes = ['Toyota', 'Honda', 'Ford', 'Chevrolet', 'Tesla'];
    const vehicleModels = ['Camry', 'Accord', 'Fusion', 'Malibu', 'Model 3'];
    const vehicleColors = ['Black', 'White', 'Silver', 'Blue', 'Red'];

    // Get service types
    const serviceTypes = await base44.asServiceRole.entities.ServiceType.filter({});

    for (let i = 0; i < driverNames.length; i++) {
      const name = driverNames[i];
      const email = `driver${i + 1}@test.com`;

      try {
        // Create driver user
        await base44.asServiceRole.auth.createUser({
          email,
          password: 'Test123!',
          full_name: name,
          role: 'driver'
        });

        // Create verification
        await base44.asServiceRole.entities.VerificationData.create({
          user_email: email,
          email_verified: true,
          phone_verified: true,
          phone_number: `+1555100${String(i).padStart(4, '0')}`,
          selfie_verified: true,
          verification_status: 'verified'
        });

        // Create driver profile
        const serviceType = serviceTypes[i % serviceTypes.length];
        const makeIdx = i % vehicleMakes.length;
        
        await base44.asServiceRole.entities.DriverProfile.create({
          user_email: email,
          vehicle_make: vehicleMakes[makeIdx],
          vehicle_model: vehicleModels[makeIdx],
          vehicle_year: String(2018 + (i % 6)),
          vehicle_color: vehicleColors[i % vehicleColors.length],
          vehicle_plate: `ABC${String(i).padStart(4, '0')}`,
          vehicle_seats: 4 + (i % 4),
          service_type_id: serviceType?.id,
          service_type_name: serviceType?.name,
          background_check_status: 'approved',
          is_online: i < 8, // 8 drivers online
          current_lat: 33.7490 + (Math.random() - 0.5) * 0.1,
          current_lng: -84.3880 + (Math.random() - 0.5) * 0.1,
          rating: 4.5 + Math.random() * 0.5,
          total_trips: Math.floor(Math.random() * 200)
        });

        // Create wallet
        await base44.asServiceRole.entities.Wallet.create({
          user_email: email,
          balance: Math.random() * 500,
          currency: 'USD'
        });

        results.drivers.push({ email, name, online: i < 8 });
      } catch (error) {
        console.error(`Failed to create driver ${email}:`, error.message);
      }
    }

    // ==========================================
    // 3. CREATE CORPORATE ACCOUNTS
    // ==========================================
    console.log('Creating corporate accounts...');

    const companies = [
      { name: 'Tech Corp Inc', contact: 'John Manager', email: 'corporate1@test.com' },
      { name: 'Consulting Group LLC', contact: 'Sarah Director', email: 'corporate2@test.com' },
      { name: 'Finance Solutions', contact: 'Michael CFO', email: 'corporate3@test.com' }
    ];

    for (const company of companies) {
      try {
        await base44.asServiceRole.auth.createUser({
          email: company.email,
          password: 'Test123!',
          full_name: company.contact,
          role: 'corporate'
        });

        await base44.asServiceRole.entities.CorporateProfile.create({
          user_email: company.email,
          company_name: company.name,
          contact_name: company.contact,
          company_phone: '+15551234567',
          status: 'active',
          employee_count: Math.floor(Math.random() * 500) + 50
        });

        await base44.asServiceRole.entities.Wallet.create({
          user_email: company.email,
          balance: Math.random() * 5000 + 1000,
          currency: 'USD'
        });

        results.corporates.push(company);
      } catch (error) {
        console.error(`Failed to create corporate ${company.email}:`, error.message);
      }
    }

    // ==========================================
    // 4. CREATE HOTELS
    // ==========================================
    console.log('Creating hotels...');

    const hotels = [
      { name: 'Grand Hotel Downtown', contact: 'Hotel Manager', email: 'hotel1@test.com', stars: 5 },
      { name: 'Business Inn & Suites', contact: 'Front Desk', email: 'hotel2@test.com', stars: 4 }
    ];

    for (const hotel of hotels) {
      try {
        await base44.asServiceRole.auth.createUser({
          email: hotel.email,
          password: 'Test123!',
          full_name: hotel.contact,
          role: 'hotel'
        });

        await base44.asServiceRole.entities.HotelProfile.create({
          user_email: hotel.email,
          hotel_name: hotel.name,
          contact_name: hotel.contact,
          hotel_phone: '+15559876543',
          address: '123 Main St, Atlanta, GA',
          star_rating: hotel.stars,
          status: 'active'
        });

        await base44.asServiceRole.entities.Wallet.create({
          user_email: hotel.email,
          balance: Math.random() * 2000,
          currency: 'USD'
        });

        results.hotels.push(hotel);
      } catch (error) {
        console.error(`Failed to create hotel ${hotel.email}:`, error.message);
      }
    }

    // ==========================================
    // 5. CREATE DISPATCHERS
    // ==========================================
    console.log('Creating dispatchers...');

    const dispatchers = [
      { name: 'City Dispatch Services', email: 'dispatcher1@test.com' },
      { name: 'Metro Cab Coordination', email: 'dispatcher2@test.com' }
    ];

    for (const dispatcher of dispatchers) {
      try {
        await base44.asServiceRole.auth.createUser({
          email: dispatcher.email,
          password: 'Test123!',
          full_name: dispatcher.name,
          role: 'dispatcher'
        });

        await base44.asServiceRole.entities.DispatcherProfile.create({
          user_email: dispatcher.email,
          dispatcher_name: dispatcher.name,
          coverage_cities: ['Atlanta', 'Decatur'],
          status: 'active',
          total_dispatched: Math.floor(Math.random() * 500)
        });

        await base44.asServiceRole.entities.Wallet.create({
          user_email: dispatcher.email,
          balance: Math.random() * 1000,
          currency: 'USD'
        });

        results.dispatchers.push(dispatcher);
      } catch (error) {
        console.error(`Failed to create dispatcher ${dispatcher.email}:`, error.message);
      }
    }

    // ==========================================
    // 6. CREATE HISTORICAL TRIPS
    // ==========================================
    console.log('Creating historical trips...');

    const pickupLocations = [
      { address: 'Hartsfield-Jackson Airport, Atlanta, GA', lat: 33.6407, lng: -84.4277 },
      { address: 'Peachtree Center, Atlanta, GA', lat: 33.7590, lng: -84.3880 },
      { address: 'Lenox Square Mall, Atlanta, GA', lat: 33.8470, lng: -84.3620 },
      { address: 'Georgia Tech, Atlanta, GA', lat: 33.7756, lng: -84.3963 },
      { address: 'Downtown Decatur, GA', lat: 33.7748, lng: -84.2963 }
    ];

    const dropoffLocations = [
      { address: 'Emory University, Atlanta, GA', lat: 33.7926, lng: -84.3257 },
      { address: 'Mercedes-Benz Stadium, Atlanta, GA', lat: 33.7553, lng: -84.4006 },
      { address: 'Ponce City Market, Atlanta, GA', lat: 33.7725, lng: -84.3655 },
      { address: 'Buckhead, Atlanta, GA', lat: 33.8418, lng: -84.3676 },
      { address: 'Little Five Points, Atlanta, GA', lat: 33.7641, lng: -84.3455 }
    ];

    // Create 120 trips (mix of completed, cancelled, in_progress)
    for (let i = 0; i < 120; i++) {
      try {
        const passenger = results.users[Math.floor(Math.random() * results.users.length)];
        const driver = results.drivers[Math.floor(Math.random() * results.drivers.length)];
        const pickup = pickupLocations[Math.floor(Math.random() * pickupLocations.length)];
        const dropoff = dropoffLocations[Math.floor(Math.random() * dropoffLocations.length)];
        
        const distance = 5 + Math.random() * 20;
        const duration = 10 + Math.random() * 40;
        const basePrice = 8 + (distance * 1.5) + (duration * 0.25);
        const agreedPrice = basePrice + (Math.random() - 0.5) * 5;

        const statuses = ['completed', 'completed', 'completed', 'completed', 'cancelled'];
        const status = i < 100 ? 'completed' : (i < 115 ? 'cancelled' : statuses[Math.floor(Math.random() * statuses.length)]);

        const daysAgo = Math.floor(Math.random() * 90);
        const createdDate = new Date();
        createdDate.setDate(createdDate.getDate() - daysAgo);

        const trip = await base44.asServiceRole.entities.Ride.create({
          passenger_email: passenger.email,
          driver_email: driver.email,
          pickup_location: pickup.address,
          pickup_lat: pickup.lat,
          pickup_lng: pickup.lng,
          dropoff_location: dropoff.address,
          dropoff_lat: dropoff.lat,
          dropoff_lng: dropoff.lng,
          passenger_offer: basePrice,
          agreed_price: agreedPrice,
          status,
          payment_method: Math.random() > 0.3 ? 'card' : 'cash',
          distance_km: distance,
          duration_minutes: duration,
          rating_passenger: status === 'completed' ? (4 + Math.random()) : null,
          rating_driver: status === 'completed' ? (4 + Math.random()) : null
        });

        // Create transaction if completed
        if (status === 'completed') {
          await base44.asServiceRole.entities.Transaction.create({
            user_email: passenger.email,
            type: 'ride_payment',
            amount: agreedPrice,
            status: 'completed',
            ride_id: trip.id
          });

          // Create review
          if (Math.random() > 0.5) {
            const comments = [
              'Great driver, very professional!',
              'Clean car and safe driving.',
              'Excellent service, highly recommend!',
              'Quick and comfortable ride.',
              'Friendly and on time.'
            ];

            await base44.asServiceRole.entities.Review.create({
              ride_id: trip.id,
              reviewer_email: passenger.email,
              reviewee_email: driver.email,
              review_type: 'passenger_to_driver',
              rating: 4 + Math.random(),
              comment: comments[Math.floor(Math.random() * comments.length)]
            });
          }
        }

        results.trips.push({ id: trip.id, status });
      } catch (error) {
        console.error(`Failed to create trip ${i}:`, error.message);
      }
    }

    // ==========================================
    // 7. CREATE PROMO CODES
    // ==========================================
    console.log('Creating promo codes...');

    const promoCodes = [
      { code: 'WELCOME10', type: 'percentage', value: 10, max_uses: 1000 },
      { code: 'SUMMER25', type: 'percentage', value: 25, max_uses: 500 },
      { code: 'RIDE5OFF', type: 'fixed', value: 5, max_uses: 2000 },
      { code: 'NEWUSER20', type: 'percentage', value: 20, max_uses: 1000 },
      { code: 'HAPPY50', type: 'fixed', value: 50, max_uses: 100 }
    ];

    for (const promo of promoCodes) {
      try {
        const validFrom = new Date();
        const validUntil = new Date();
        validUntil.setMonth(validUntil.getMonth() + 3);

        await base44.asServiceRole.entities.PromoCode.create({
          code: promo.code,
          discount_type: promo.type,
          discount_value: promo.value,
          max_uses: promo.max_uses,
          used_count: Math.floor(Math.random() * 50),
          valid_from: validFrom.toISOString().split('T')[0],
          valid_until: validUntil.toISOString().split('T')[0],
          min_trip_amount: 10,
          max_discount: promo.type === 'percentage' ? 20 : null,
          active: true
        });

        results.promo_codes.push(promo);
      } catch (error) {
        console.error(`Failed to create promo ${promo.code}:`, error.message);
      }
    }

    // ==========================================
    // 8. CREATE SAMPLE NOTIFICATIONS
    // ==========================================
    console.log('Creating sample notifications...');

    for (let i = 0; i < 20; i++) {
      try {
        const user = results.users[Math.floor(Math.random() * results.users.length)];
        const types = ['ride_request', 'ride_accepted', 'ride_completed', 'promo', 'info'];
        const type = types[Math.floor(Math.random() * types.length)];

        await base44.asServiceRole.entities.Notification.create({
          user_email: user.email,
          type,
          title: `Test Notification ${i + 1}`,
          message: 'This is a test notification for the system',
          is_read: Math.random() > 0.5
        });

        results.notifications.push({ user: user.email, type });
      } catch (error) {
        console.error(`Failed to create notification ${i}:`, error.message);
      }
    }

    // ==========================================
    // SUMMARY
    // ==========================================
    return Response.json({
      success: true,
      message: 'Test data seeded successfully!',
      summary: {
        passengers: results.users.length,
        drivers: results.drivers.length,
        corporates: results.corporates.length,
        hotels: results.hotels.length,
        dispatchers: results.dispatchers.length,
        trips: results.trips.length,
        promo_codes: results.promo_codes.length,
        notifications: results.notifications.length
      },
      data: results
    });

  } catch (error) {
    console.error('Seed test data error:', error);
    return Response.json({ 
      success: false,
      error: error.message 
    }, { status: 500 });
  }
});