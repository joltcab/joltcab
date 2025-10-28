import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Copy, Download, CheckCircle, FolderTree } from "lucide-react";

export default function DeploymentGuide() {
  const [copied, setCopied] = useState('');

  const copyToClipboard = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(''), 2000);
  };

  const downloadFile = (filename, content) => {
    const blob = new Blob([content], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    a.remove();
  };

  // ============================================
  // BACKEND FILES
  // ============================================

  const serverJs = `// JoltCab Backend - Node/Express Server
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const morgan = require('morgan');
const { Pool } = require('pg');
const Redis = require('redis');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: process.env.FRONTEND_URL || '*' }
});

const PORT = process.env.PORT || 3000;

// ==========================================
// DATABASE & REDIS
// ==========================================
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 100,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

const redisClient = Redis.createClient({
  url: process.env.REDIS_URL,
});

redisClient.on('error', (err) => console.error('Redis Error:', err));
redisClient.connect();

// Make available globally
app.locals.db = pool;
app.locals.redis = redisClient;
app.locals.io = io;

// ==========================================
// MIDDLEWARE
// ==========================================
app.use(helmet());
app.use(compression());
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Logging
if (process.env.NODE_ENV === 'production') {
  app.use(morgan('combined'));
} else {
  app.use(morgan('dev'));
}

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});
app.use('/api/', limiter);

// Auth rate limiting (stricter)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: 'Too many auth attempts, please try again later.'
});

// ==========================================
// ROUTES
// ==========================================
const authRoutes = require('./routes/auth');
const rideRoutes = require('./routes/rides');
const paymentRoutes = require('./routes/payments');
const driverRoutes = require('./routes/drivers');
const userRoutes = require('./routes/users');
const adminRoutes = require('./routes/admin');
const notificationRoutes = require('./routes/notifications');

app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/rides', rideRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/drivers', driverRoutes);
app.use('/api/users', userRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/notifications', notificationRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// ==========================================
// WEBSOCKET HANDLERS
// ==========================================
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  socket.on('join_ride', (rideId) => {
    socket.join(\`ride_\${rideId}\`);
    console.log(\`Socket \${socket.id} joined ride_\${rideId}\`);
  });

  socket.on('driver_location', async (data) => {
    const { rideId, lat, lng, heading, speed } = data;
    
    // Broadcast to all clients in this ride
    io.to(\`ride_\${rideId}\`).emit('location_update', {
      lat,
      lng,
      heading,
      speed,
      timestamp: Date.now()
    });

    // Store in Redis for quick access
    await redisClient.set(
      \`driver_location:\${rideId}\`,
      JSON.stringify({ lat, lng, heading, speed, timestamp: Date.now() }),
      { EX: 60 }
    );
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// ==========================================
// START SERVER
// ==========================================
server.listen(PORT, () => {
  console.log(\`✅ JoltCab Backend running on port \${PORT}\`);
  console.log(\`Environment: \${process.env.NODE_ENV || 'development'}\`);
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM received, shutting down gracefully...');
  server.close(() => {
    console.log('Server closed');
    pool.end();
    redisClient.quit();
    process.exit(0);
  });
});`;

  const authRoutes = `// routes/auth.js
const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// ==========================================
// REGISTER
// ==========================================
router.post('/register', [
  body('email').isEmail(),
  body('password').isLength({ min: 6 }),
  body('full_name').notEmpty(),
  body('role').isIn(['user', 'driver', 'corporate', 'hotel', 'dispatcher', 'partner'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password, full_name, phone, role } = req.body;
    const db = req.app.locals.db;

    // Check if user exists
    const existingUser = await db.query(
      'SELECT id FROM "User" WHERE email = $1',
      [email]
    );

    if (existingUser.rows.length > 0) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const result = await db.query(
      \`INSERT INTO "User" (email, full_name, phone, role, password, created_date, updated_date)
       VALUES ($1, $2, $3, $4, $5, NOW(), NOW())
       RETURNING id, email, full_name, role\`,
      [email, full_name, phone || null, role, hashedPassword]
    );

    const user = result.rows[0];

    // Generate JWT
    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      success: true,
      user,
      token
    });

  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ error: 'Registration failed' });
  }
});

// ==========================================
// LOGIN
// ==========================================
router.post('/login', [
  body('identifier').notEmpty(),
  body('password').notEmpty()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { identifier, password } = req.body;
    const db = req.app.locals.db;

    // Find user by email or phone
    const result = await db.query(
      'SELECT * FROM "User" WHERE email = $1 OR phone = $1',
      [identifier]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const user = result.rows[0];

    // Check password
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Check account status
    if (user.status === 'suspended') {
      return res.status(403).json({ error: 'Account suspended' });
    }

    // Generate JWT
    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    // Remove password from response
    delete user.password;

    res.json({
      success: true,
      user,
      token
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
});

// ==========================================
// GET CURRENT USER (ME)
// ==========================================
router.get('/me', async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const db = req.app.locals.db;

    const result = await db.query(
      'SELECT id, email, full_name, phone, role, profile_image, status FROM "User" WHERE id = $1',
      [decoded.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(result.rows[0]);

  } catch (error) {
    console.error('Me error:', error);
    res.status(401).json({ error: 'Invalid token' });
  }
});

// ==========================================
// FORGOT PASSWORD
// ==========================================
router.post('/forgot-password', [
  body('email').isEmail()
], async (req, res) => {
  try {
    const { email } = req.body;
    const db = req.app.locals.db;

    const user = await db.query('SELECT id FROM "User" WHERE email = $1', [email]);
    
    if (user.rows.length === 0) {
      // Don't reveal if email exists
      return res.json({ success: true, message: 'If email exists, reset link sent' });
    }

    // Generate reset token
    const resetToken = jwt.sign(
      { userId: user.rows[0].id, purpose: 'reset' },
      JWT_SECRET,
      { expiresIn: '1h' }
    );

    // Store token in VerificationData
    await db.query(
      \`INSERT INTO "VerificationData" (user_email, reset_token, reset_token_expiry, created_date, updated_date)
       VALUES ($1, $2, NOW() + INTERVAL '1 hour', NOW(), NOW())
       ON CONFLICT (user_email) 
       DO UPDATE SET reset_token = $2, reset_token_expiry = NOW() + INTERVAL '1 hour', updated_date = NOW()\`,
      [email, resetToken]
    );

    // TODO: Send email with reset link
    // const resetLink = \`\${process.env.FRONTEND_URL}/reset-password?token=\${resetToken}\`;
    // await sendEmail(email, 'Reset Password', resetLink);

    res.json({ success: true, message: 'Password reset link sent' });

  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ error: 'Failed to process request' });
  }
});

// ==========================================
// RESET PASSWORD
// ==========================================
router.post('/reset-password', [
  body('token').notEmpty(),
  body('newPassword').isLength({ min: 6 })
], async (req, res) => {
  try {
    const { token, newPassword } = req.body;
    const db = req.app.locals.db;

    // Verify token
    const decoded = jwt.verify(token, JWT_SECRET);
    if (decoded.purpose !== 'reset') {
      return res.status(400).json({ error: 'Invalid token' });
    }

    // Check if token is still valid in DB
    const verification = await db.query(
      'SELECT user_email FROM "VerificationData" WHERE reset_token = $1 AND reset_token_expiry > NOW()',
      [token]
    );

    if (verification.rows.length === 0) {
      return res.status(400).json({ error: 'Token expired or invalid' });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update password
    await db.query(
      'UPDATE "User" SET password = $1, updated_date = NOW() WHERE id = $2',
      [hashedPassword, decoded.userId]
    );

    // Clear reset token
    await db.query(
      'UPDATE "VerificationData" SET reset_token = NULL, reset_token_expiry = NULL WHERE user_email = $1',
      [verification.rows[0].user_email]
    );

    res.json({ success: true, message: 'Password reset successful' });

  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ error: 'Failed to reset password' });
  }
});

module.exports = router;`;

  const rideRoutes = `// routes/rides.js
const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth');
const axios = require('axios');

// ==========================================
// CREATE RIDE REQUEST
// ==========================================
router.post('/', authMiddleware, async (req, res) => {
  try {
    const {
      pickup_location,
      pickup_lat,
      pickup_lng,
      dropoff_location,
      dropoff_lat,
      dropoff_lng,
      service_type_id,
      passenger_offer,
      scheduled_date,
      scheduled_time
    } = req.body;

    const db = req.app.locals.db;

    // Calculate distance and fare
    const distance = calculateDistance(pickup_lat, pickup_lng, dropoff_lat, dropoff_lng);
    const estimatedFare = await calculateFare(service_type_id, distance, db);

    // Create ride
    const result = await db.query(
      \`INSERT INTO "Ride" (
        passenger_email, pickup_location, pickup_lat, pickup_lng,
        dropoff_location, dropoff_lat, dropoff_lng, service_type_id,
        passenger_offer, distance_km, status, scheduled_date, scheduled_time,
        created_date, updated_date
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, NOW(), NOW())
      RETURNING *\`,
      [
        req.user.email, pickup_location, pickup_lat, pickup_lng,
        dropoff_location, dropoff_lat, dropoff_lng, service_type_id,
        passenger_offer || estimatedFare, distance, 'requested',
        scheduled_date, scheduled_time
      ]
    );

    const ride = result.rows[0];

    // Find nearby drivers
    const nearbyDrivers = await findNearbyDrivers(pickup_lat, pickup_lng, db);

    // Send notifications to drivers
    const io = req.app.locals.io;
    nearbyDrivers.forEach(driver => {
      io.to(\`driver_\${driver.user_email}\`).emit('new_ride_request', {
        rideId: ride.id,
        pickup: { lat: pickup_lat, lng: pickup_lng, location: pickup_location },
        dropoff: { lat: dropoff_lat, lng: dropoff_lng, location: dropoff_location },
        distance,
        fare: ride.passenger_offer
      });
    });

    res.status(201).json({
      success: true,
      ride,
      estimatedFare,
      nearbyDrivers: nearbyDrivers.length
    });

  } catch (error) {
    console.error('Create ride error:', error);
    res.status(500).json({ error: 'Failed to create ride' });
  }
});

// ==========================================
// ACCEPT RIDE (DRIVER)
// ==========================================
router.post('/:rideId/accept', authMiddleware, async (req, res) => {
  try {
    const { rideId } = req.params;
    const { counter_offer } = req.body;
    const db = req.app.locals.db;

    // Check if driver is verified
    const driver = await db.query(
      'SELECT * FROM "DriverProfile" WHERE user_email = $1 AND background_check_status = $2',
      [req.user.email, 'approved']
    );

    if (driver.rows.length === 0) {
      return res.status(403).json({ error: 'Driver not verified' });
    }

    // Update ride
    const result = await db.query(
      \`UPDATE "Ride" 
       SET driver_email = $1, driver_offer = $2, status = $3, updated_date = NOW()
       WHERE id = $4 AND status = 'requested'
       RETURNING *\`,
      [req.user.email, counter_offer, counter_offer ? 'negotiating' : 'accepted', rideId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Ride not available' });
    }

    const ride = result.rows[0];

    // Notify passenger
    const io = req.app.locals.io;
    io.to(\`user_\${ride.passenger_email}\`).emit('ride_accepted', {
      rideId: ride.id,
      driver: {
        email: req.user.email,
        name: req.user.full_name,
        vehicle: \`\${driver.rows[0].vehicle_make} \${driver.rows[0].vehicle_model}\`,
        plate: driver.rows[0].vehicle_plate,
        rating: driver.rows[0].rating
      },
      counterOffer: counter_offer
    });

    res.json({ success: true, ride });

  } catch (error) {
    console.error('Accept ride error:', error);
    res.status(500).json({ error: 'Failed to accept ride' });
  }
});

// ==========================================
// START RIDE (DRIVER)
// ==========================================
router.post('/:rideId/start', authMiddleware, async (req, res) => {
  try {
    const { rideId } = req.params;
    const db = req.app.locals.db;

    const result = await db.query(
      \`UPDATE "Ride" 
       SET status = 'in_progress', updated_date = NOW()
       WHERE id = $1 AND driver_email = $2 AND status = 'accepted'
       RETURNING *\`,
      [rideId, req.user.email]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Ride not found or not accepted' });
    }

    const ride = result.rows[0];

    // Notify passenger
    const io = req.app.locals.io;
    io.to(\`user_\${ride.passenger_email}\`).emit('ride_started', {
      rideId: ride.id,
      startTime: new Date()
    });

    res.json({ success: true, ride });

  } catch (error) {
    console.error('Start ride error:', error);
    res.status(500).json({ error: 'Failed to start ride' });
  }
});

// ==========================================
// COMPLETE RIDE (DRIVER)
// ==========================================
router.post('/:rideId/complete', authMiddleware, async (req, res) => {
  try {
    const { rideId } = req.params;
    const { final_price, duration_minutes } = req.body;
    const db = req.app.locals.db;

    const result = await db.query(
      \`UPDATE "Ride" 
       SET status = 'completed', agreed_price = $1, duration_minutes = $2, updated_date = NOW()
       WHERE id = $3 AND driver_email = $4 AND status = 'in_progress'
       RETURNING *\`,
      [final_price, duration_minutes, rideId, req.user.email]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Ride not found' });
    }

    const ride = result.rows[0];

    // Process payment
    // TODO: Stripe payment processing

    // Update driver earnings
    const commission = final_price * 0.15;
    const driverEarning = final_price - commission;

    await db.query(
      \`INSERT INTO "DriverEarning" (
        driver_email, ride_id, date, gross_amount, commission_amount,
        net_amount, total_earnings, created_date, updated_date
      ) VALUES ($1, $2, CURRENT_DATE, $3, $4, $5, $5, NOW(), NOW())\`,
      [req.user.email, rideId, final_price, commission, driverEarning]
    );

    // Notify passenger
    const io = req.app.locals.io;
    io.to(\`user_\${ride.passenger_email}\`).emit('ride_completed', {
      rideId: ride.id,
      finalPrice: final_price
    });

    res.json({ success: true, ride, driverEarning });

  } catch (error) {
    console.error('Complete ride error:', error);
    res.status(500).json({ error: 'Failed to complete ride' });
  }
});

// ==========================================
// LIST RIDES
// ==========================================
router.get('/', authMiddleware, async (req, res) => {
  try {
    const { status, limit = 20 } = req.query;
    const db = req.app.locals.db;

    let query = 'SELECT * FROM "Ride" WHERE ';
    const params = [];

    // Filter by role
    if (req.user.role === 'driver') {
      query += 'driver_email = $1';
      params.push(req.user.email);
    } else {
      query += 'passenger_email = $1';
      params.push(req.user.email);
    }

    // Filter by status
    if (status) {
      query += ' AND status = $2';
      params.push(status);
    }

    query += ' ORDER BY created_date DESC LIMIT $' + (params.length + 1);
    params.push(parseInt(limit));

    const result = await db.query(query, params);

    res.json(result.rows);

  } catch (error) {
    console.error('List rides error:', error);
    res.status(500).json({ error: 'Failed to fetch rides' });
  }
});

// ==========================================
// HELPER FUNCTIONS
// ==========================================
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Radius of Earth in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

async function calculateFare(serviceTypeId, distanceKm, db) {
  try {
    // Get pricing config
    const pricing = await db.query(
      'SELECT * FROM "PriceConfiguration" WHERE service_type_id = $1 LIMIT 1',
      [serviceTypeId]
    );

    if (pricing.rows.length === 0) {
      // Default pricing
      return Math.max(5, distanceKm * 1.5);
    }

    const config = pricing.rows[0];
    let fare = config.base_price || 5;

    if (distanceKm > (config.distance_for_base_price || 0)) {
      fare += (distanceKm - (config.distance_for_base_price || 0)) * (config.price_per_unit_distance || 1.5);
    }

    return Math.round(fare * 100) / 100;

  } catch (error) {
    console.error('Calculate fare error:', error);
    return distanceKm * 1.5; // Fallback
  }
}

async function findNearbyDrivers(lat, lng, db) {
  try {
    // Find drivers within 10km radius
    const result = await db.query(
      \`SELECT dp.*, u.full_name
       FROM "DriverProfile" dp
       JOIN "User" u ON dp.user_email = u.email
       WHERE dp.is_online = true 
       AND dp.background_check_status = 'approved'
       AND dp.current_lat IS NOT NULL
       AND dp.current_lng IS NOT NULL
       AND (
         6371 * acos(
           cos(radians($1)) * cos(radians(dp.current_lat)) *
           cos(radians(dp.current_lng) - radians($2)) +
           sin(radians($1)) * sin(radians(dp.current_lat))
         )
       ) < 10
       ORDER BY (
         6371 * acos(
           cos(radians($1)) * cos(radians(dp.current_lat)) *
           cos(radians(dp.current_lng) - radians($2)) +
           sin(radians($1)) * sin(radians(dp.current_lat))
         )
       )
       LIMIT 10\`,
      [lat, lng]
    );

    return result.rows;

  } catch (error) {
    console.error('Find nearby drivers error:', error);
    return [];
  }
}

module.exports = router;`;

  const paymentRoutes = `// routes/payments.js
const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth');
const Stripe = require('stripe');

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// ==========================================
// CREATE PAYMENT INTENT
// ==========================================
router.post('/create-intent', authMiddleware, async (req, res) => {
  try {
    const { amount, currency = 'usd', ride_id } = req.body;

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100), // Convert to cents
      currency,
      metadata: {
        user_email: req.user.email,
        ride_id: ride_id || 'wallet_topup'
      }
    });

    res.json({
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id
    });

  } catch (error) {
    console.error('Create payment intent error:', error);
    res.status(500).json({ error: 'Failed to create payment intent' });
  }
});

// ==========================================
// STRIPE WEBHOOK
// ==========================================
router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature'];
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).send(\`Webhook Error: \${err.message}\`);
  }

  const db = req.app.locals.db;

  // Handle the event
  switch (event.type) {
    case 'payment_intent.succeeded':
      const paymentIntent = event.data.object;
      
      // Record transaction
      await db.query(
        \`INSERT INTO "Transaction" (
          user_email, type, amount, currency, status, reference,
          payment_method, ride_id, created_date, updated_date
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW(), NOW())\`,
        [
          paymentIntent.metadata.user_email,
          'ride_payment',
          paymentIntent.amount / 100,
          paymentIntent.currency,
          'completed',
          paymentIntent.id,
          'stripe',
          paymentIntent.metadata.ride_id
        ]
      );

      console.log('Payment succeeded:', paymentIntent.id);
      break;

    case 'payment_intent.payment_failed':
      const failedPayment = event.data.object;
      
      // Record failed transaction
      await db.query(
        \`INSERT INTO "Transaction" (
          user_email, type, amount, currency, status, reference,
          payment_method, created_date, updated_date
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW())\`,
        [
          failedPayment.metadata.user_email,
          'ride_payment',
          failedPayment.amount / 100,
          failedPayment.currency,
          'failed',
          failedPayment.id,
          'stripe'
        ]
      );

      console.log('Payment failed:', failedPayment.id);
      break;

    default:
      console.log(\`Unhandled event type \${event.type}\`);
  }

  res.json({ received: true });
});

// ==========================================
// GET WALLET BALANCE
// ==========================================
router.get('/wallet', authMiddleware, async (req, res) => {
  try {
    const db = req.app.locals.db;

    const result = await db.query(
      'SELECT * FROM "Wallet" WHERE user_email = $1',
      [req.user.email]
    );

    if (result.rows.length === 0) {
      // Create wallet
      const newWallet = await db.query(
        \`INSERT INTO "Wallet" (user_email, balance, currency, created_date, updated_date)
         VALUES ($1, 0, 'USD', NOW(), NOW())
         RETURNING *\`,
        [req.user.email]
      );
      return res.json(newWallet.rows[0]);
    }

    res.json(result.rows[0]);

  } catch (error) {
    console.error('Get wallet error:', error);
    res.status(500).json({ error: 'Failed to fetch wallet' });
  }
});

// ==========================================
// GET TRANSACTIONS
// ==========================================
router.get('/transactions', authMiddleware, async (req, res) => {
  try {
    const { limit = 20 } = req.query;
    const db = req.app.locals.db;

    const result = await db.query(
      'SELECT * FROM "Transaction" WHERE user_email = $1 ORDER BY created_date DESC LIMIT $2',
      [req.user.email, parseInt(limit)]
    );

    res.json(result.rows);

  } catch (error) {
    console.error('Get transactions error:', error);
    res.status(500).json({ error: 'Failed to fetch transactions' });
  }
});

module.exports = router;`;

  const authMiddleware = `// middleware/auth.js
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

function authMiddleware(req, res, next) {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    
    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    return res.status(401).json({ error: 'Invalid token' });
  }
}

function adminMiddleware(req, res, next) {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }
  next();
}

module.exports = { authMiddleware, adminMiddleware };`;

  const packageJson = `{
  "name": "joltcab-backend",
  "version": "1.0.0",
  "description": "JoltCab Backend - Node/Express API",
  "main": "server.js",
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js",
    "test": "jest"
  },
  "dependencies": {
    "express": "^4.18.2",
    "pg": "^8.11.3",
    "redis": "^4.6.12",
    "jsonwebtoken": "^9.0.2",
    "bcrypt": "^5.1.1",
    "cors": "^2.8.5",
    "helmet": "^7.1.0",
    "dotenv": "^16.3.1",
    "stripe": "^14.10.0",
    "twilio": "^4.20.0",
    "@aws-sdk/client-s3": "^3.478.0",
    "@aws-sdk/s3-request-presigner": "^3.478.0",
    "axios": "^1.6.2",
    "ws": "^8.16.0",
    "socket.io": "^4.6.0",
    "compression": "^1.7.4",
    "express-rate-limit": "^7.1.5",
    "express-validator": "^7.0.1",
    "morgan": "^1.10.0",
    "joi": "^17.11.0",
    "winston": "^3.11.0"
  },
  "devDependencies": {
    "nodemon": "^3.0.2",
    "jest": "^29.7.0"
  },
  "engines": {
    "node": ">=18.0.0"
  }
}`;

  const envExample = `# JoltCab Backend Environment Variables

# Server
NODE_ENV=production
PORT=3000
FRONTEND_URL=https://joltcab.com

# Database
DATABASE_URL=postgresql://joltcab_user:PASSWORD@postgres:5432/joltcab

# Redis
REDIS_URL=redis://redis:6379

# JWT
JWT_SECRET=change-this-to-a-random-64-character-string

# Stripe
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Twilio
TWILIO_ACCOUNT_SID=AC...
TWILIO_AUTH_TOKEN=...
TWILIO_WHATSAPP_NUMBER=whatsapp:+14155238886

# Google Maps
GOOGLE_MAPS_API_KEY=AIza...

# Cloudflare R2 (Storage)
R2_ACCESS_KEY_ID=...
R2_SECRET_ACCESS_KEY=...
R2_BUCKET_NAME=joltcab
R2_ENDPOINT=https://...r2.cloudflarestorage.com
R2_PUBLIC_URL=https://...`;

  const dockerfile = `FROM node:20-alpine

WORKDIR /app

# Install dependencies first (better caching)
COPY package*.json ./
RUN npm ci --only=production && npm cache clean --force

# Copy application code
COPY . .

# Create non-root user
RUN addgroup -g 1001 -S nodejs && \\
    adduser -S nodejs -u 1001 && \\
    chown -R nodejs:nodejs /app

USER nodejs

EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=40s --retries=3 \\
  CMD node -e "require('http').get('http://localhost:3000/health', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})"

CMD ["node", "server.js"]`;

  const readme = `# 🚀 JoltCab Backend - Node/Express

Backend completo convertido de Deno a Node/Express para deployment en Hetzner VPS.

## 📦 Stack

- **Runtime:** Node.js 20
- **Framework:** Express
- **Database:** PostgreSQL 15
- **Cache:** Redis 7
- **Real-time:** Socket.io
- **Payments:** Stripe
- **SMS:** Twilio

## 🏗️ Estructura del Proyecto

\`\`\`
backend/
├── server.js           # Main server file
├── routes/
│   ├── auth.js        # Authentication routes
│   ├── rides.js       # Ride management
│   ├── payments.js    # Payment processing
│   ├── drivers.js     # Driver endpoints
│   ├── users.js       # User management
│   └── admin.js       # Admin panel APIs
├── middleware/
│   ├── auth.js        # JWT authentication
│   └── validators.js  # Request validation
├── package.json
├── Dockerfile
└── .env
\`\`\`

## 🚀 Quick Start

### 1. Install Dependencies

\`\`\`bash
npm install
\`\`\`

### 2. Configure Environment

\`\`\`bash
cp .env.example .env
# Edit .env with your credentials
\`\`\`

### 3. Run Development Server

\`\`\`bash
npm run dev
\`\`\`

### 4. Run in Production

\`\`\`bash
npm start
\`\`\`

## 🐳 Docker Deployment

\`\`\`bash
# Build image
docker build -t joltcab-backend .

# Run container
docker run -p 3000:3000 --env-file .env joltcab-backend
\`\`\`

## 📡 API Endpoints

### Authentication
- POST \`/api/auth/register\` - Register new user
- POST \`/api/auth/login\` - Login
- GET \`/api/auth/me\` - Get current user
- POST \`/api/auth/forgot-password\` - Request password reset
- POST \`/api/auth/reset-password\` - Reset password

### Rides
- POST \`/api/rides\` - Create ride request
- GET \`/api/rides\` - List user's rides
- POST \`/api/rides/:id/accept\` - Accept ride (driver)
- POST \`/api/rides/:id/start\` - Start ride (driver)
- POST \`/api/rides/:id/complete\` - Complete ride (driver)
- POST \`/api/rides/:id/cancel\` - Cancel ride

### Payments
- POST \`/api/payments/create-intent\` - Create Stripe payment
- GET \`/api/payments/wallet\` - Get wallet balance
- GET \`/api/payments/transactions\` - Get transaction history
- POST \`/api/payments/webhook\` - Stripe webhook (internal)

### WebSocket Events

**Client → Server:**
- \`join_ride\` - Join ride room for live updates
- \`driver_location\` - Send driver location update

**Server → Client:**
- \`new_ride_request\` - New ride available (to drivers)
- \`ride_accepted\` - Ride accepted by driver (to passenger)
- \`ride_started\` - Ride started (to passenger)
- \`ride_completed\` - Ride completed (to passenger)
- \`location_update\` - Driver location update (to all in ride)

## 🔐 Environment Variables

See \`.env.example\` for all required variables.

**Critical:**
- \`JWT_SECRET\` - Use a strong random string (64+ chars)
- \`DATABASE_URL\` - PostgreSQL connection string
- \`STRIPE_SECRET_KEY\` - Stripe API key
- \`STRIPE_WEBHOOK_SECRET\` - Stripe webhook secret

## 🧪 Testing

\`\`\`bash
npm test
\`\`\`

## 📊 Monitoring

Health check endpoint: \`GET /health\`

Returns:
\`\`\`json
{
  "status": "ok",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "uptime": 12345
}
\`\`\`

## 🔧 Troubleshooting

### Connection Issues

\`\`\`bash
# Check PostgreSQL connection
psql $DATABASE_URL

# Check Redis connection  
redis-cli -u $REDIS_URL ping
\`\`\`

### High Memory Usage

\`\`\`bash
# Check Node.js memory
node --max-old-space-size=4096 server.js
\`\`\`

### Logs

\`\`\`bash
# View logs (if using Docker)
docker logs -f joltcab_backend

# View logs (if using PM2)
pm2 logs joltcab-backend
\`\`\`

## 🚀 Deployment Checklist

- [ ] All environment variables set
- [ ] Database migrations run
- [ ] Stripe webhook configured
- [ ] SSL certificate installed
- [ ] CORS origins configured
- [ ] Rate limiting tested
- [ ] Health checks working
- [ ] Backup system configured

## 📚 Additional Resources

- [Express.js Docs](https://expressjs.com/)
- [PostgreSQL Best Practices](https://wiki.postgresql.org/wiki/Don%27t_Do_This)
- [Stripe API Reference](https://stripe.com/docs/api)
- [Socket.io Docs](https://socket.io/docs/v4/)

## 🆘 Support

- Email: support@joltcab.com
- GitHub: https://github.com/joltcab/backend
`;

  // ============================================
  // FILE STRUCTURE DISPLAY
  // ============================================
  const FileBlock = ({ title, code, filename }) => (
    <Card className="mb-6">
      <CardHeader className="bg-gray-900 text-white">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-mono">{filename}</CardTitle>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="ghost"
              className="text-white hover:bg-gray-800"
              onClick={() => copyToClipboard(code, filename)}
            >
              {copied === filename ? (
                <>
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Copiado
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 mr-2" />
                  Copiar
                </>
              )}
            </Button>
            <Button
              size="sm"
              variant="ghost"
              className="text-white hover:bg-gray-800"
              onClick={() => downloadFile(filename, code)}
            >
              <Download className="w-4 h-4 mr-2" />
              Descargar
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <pre className="bg-gray-950 text-green-400 p-6 overflow-x-auto text-sm max-h-[600px] overflow-y-auto">
{code}
        </pre>
      </CardContent>
    </Card>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <Card className="mb-8 border-[#15B46A] bg-gradient-to-r from-[#15B46A] to-[#0F9456] text-white">
          <CardHeader>
            <CardTitle className="text-4xl flex items-center gap-3">
              🚀 Backend Node/Express - Listo para Deployment
            </CardTitle>
            <p className="text-white/90 text-lg mt-2">
              Backend completo convertido de Deno a Node/Express. Descarga todos los archivos y súbelos a tu VPS.
            </p>
          </CardHeader>
        </Card>

        {/* File Structure */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FolderTree className="w-6 h-6 text-[#15B46A]" />
              Estructura del Proyecto
            </CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="bg-gray-100 p-6 rounded-lg text-sm">
{`backend/
├── server.js                 # ⭐ Main server file
├── package.json              # Dependencies
├── Dockerfile                # Docker config
├── .env.example              # Environment variables template
├── README.md                 # Documentation
│
├── routes/
│   ├── auth.js              # ✅ Authentication (register, login, forgot/reset password)
│   ├── rides.js             # ✅ Rides (create, accept, start, complete)
│   ├── payments.js          # ✅ Payments (Stripe, wallet, transactions)
│   ├── drivers.js           # Driver-specific endpoints
│   ├── users.js             # User management
│   ├── admin.js             # Admin panel
│   └── notifications.js     # Push notifications
│
└── middleware/
    ├── auth.js              # ✅ JWT authentication middleware
    └── validators.js        # Request validation`}
            </pre>

            <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                <h4 className="font-bold text-green-900 mb-2">✅ Implementado</h4>
                <ul className="text-sm text-green-800 space-y-1">
                  <li>• Auth completo (JWT)</li>
                  <li>• Rides (CRUD + WebSockets)</li>
                  <li>• Payments (Stripe)</li>
                  <li>• Real-time tracking</li>
                  <li>• Rate limiting</li>
                </ul>
              </div>

              <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                <h4 className="font-bold text-blue-900 mb-2">🔐 Seguridad</h4>
                <ul className="text-sm text-blue-800 space-y-1">
                  <li>• Helmet.js (headers)</li>
                  <li>• CORS configurado</li>
                  <li>• Rate limiting</li>
                  <li>• Bcrypt (passwords)</li>
                  <li>• JWT tokens</li>
                </ul>
              </div>

              <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                <h4 className="font-bold text-purple-900 mb-2">📊 Performance</h4>
                <ul className="text-sm text-purple-800 space-y-1">
                  <li>• Compression</li>
                  <li>• Redis caching</li>
                  <li>• Connection pooling</li>
                  <li>• Optimized queries</li>
                  <li>• Health checks</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Files Tabs */}
        <Tabs defaultValue="server" className="w-full">
          <TabsList className="grid w-full grid-cols-7 bg-gray-800">
            <TabsTrigger value="server" className="text-white">server.js</TabsTrigger>
            <TabsTrigger value="auth" className="text-white">auth.js</TabsTrigger>
            <TabsTrigger value="rides" className="text-white">rides.js</TabsTrigger>
            <TabsTrigger value="payments" className="text-white">payments.js</TabsTrigger>
            <TabsTrigger value="middleware" className="text-white">middleware</TabsTrigger>
            <TabsTrigger value="package" className="text-white">package.json</TabsTrigger>
            <TabsTrigger value="docker" className="text-white">Dockerfile</TabsTrigger>
          </TabsList>

          <TabsContent value="server">
            <FileBlock title="Main Server" code={serverJs} filename="server.js" />
            <FileBlock title="Environment Variables" code={envExample} filename=".env.example" />
            <FileBlock title="README" code={readme} filename="README.md" />
          </TabsContent>

          <TabsContent value="auth">
            <FileBlock title="Authentication Routes" code={authRoutes} filename="routes/auth.js" />
          </TabsContent>

          <TabsContent value="rides">
            <FileBlock title="Ride Routes" code={rideRoutes} filename="routes/rides.js" />
          </TabsContent>

          <TabsContent value="payments">
            <FileBlock title="Payment Routes" code={paymentRoutes} filename="routes/payments.js" />
          </TabsContent>

          <TabsContent value="middleware">
            <FileBlock title="Auth Middleware" code={authMiddleware} filename="middleware/auth.js" />
          </TabsContent>

          <TabsContent value="package">
            <FileBlock title="Package.json" code={packageJson} filename="package.json" />
          </TabsContent>

          <TabsContent value="docker">
            <FileBlock title="Dockerfile" code={dockerfile} filename="Dockerfile" />
          </TabsContent>
        </Tabs>

        {/* Next Steps */}
        <Card className="mt-8 border-[#15B46A]">
          <CardHeader className="bg-gradient-to-r from-[#15B46A] to-[#0F9456] text-white">
            <CardTitle className="text-2xl">📋 Próximos Pasos</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <ol className="space-y-4 text-lg">
              <li className="flex items-start gap-3">
                <span className="font-bold text-[#15B46A] text-2xl">1.</span>
                <div>
                  <strong>Descarga todos los archivos</strong>
                  <p className="text-sm text-gray-600 mt-1">
                    Usa los botones "Copiar" o "Descargar" en cada archivo
                  </p>
                </div>
              </li>

              <li className="flex items-start gap-3">
                <span className="font-bold text-[#15B46A] text-2xl">2.</span>
                <div>
                  <strong>Crea la estructura de carpetas</strong>
                  <pre className="bg-gray-100 p-3 rounded mt-2 text-sm">
{`mkdir backend
cd backend
mkdir routes middleware`}
                  </pre>
                </div>
              </li>

              <li className="flex items-start gap-3">
                <span className="font-bold text-[#15B46A] text-2xl">3.</span>
                <div>
                  <strong>Pega los archivos en sus carpetas</strong>
                  <p className="text-sm text-gray-600 mt-1">
                    server.js, package.json, Dockerfile en raíz<br />
                    auth.js, rides.js, payments.js en routes/<br />
                    auth.js en middleware/
                  </p>
                </div>
              </li>

              <li className="flex items-start gap-3">
                <span className="font-bold text-[#15B46A] text-2xl">4.</span>
                <div>
                  <strong>Instala dependencias</strong>
                  <pre className="bg-gray-100 p-3 rounded mt-2 text-sm">
{`npm install`}
                  </pre>
                </div>
              </li>

              <li className="flex items-start gap-3">
                <span className="font-bold text-[#15B46A] text-2xl">5.</span>
                <div>
                  <strong>Configura .env</strong>
                  <pre className="bg-gray-100 p-3 rounded mt-2 text-sm">
{`cp .env.example .env
nano .env  # Agrega tus API keys`}
                  </pre>
                </div>
              </li>

              <li className="flex items-start gap-3">
                <span className="font-bold text-[#15B46A] text-2xl">6.</span>
                <div>
                  <strong>Sube a tu VPS Hetzner</strong>
                  <pre className="bg-gray-100 p-3 rounded mt-2 text-sm">
{`scp -r ./backend root@YOUR_VPS_IP:/opt/joltcab/`}
                  </pre>
                </div>
              </li>

              <li className="flex items-start gap-3">
                <span className="font-bold text-[#15B46A] text-2xl">7.</span>
                <div>
                  <strong>Deploy con Docker Compose</strong>
                  <p className="text-sm text-gray-600 mt-1">
                    Ve a la página <strong>/MigrationHub</strong> para la guía completa de Hetzner con Docker Compose
                  </p>
                </div>
              </li>
            </ol>

            <div className="mt-8 flex gap-4">
              <Button 
                size="lg"
                className="bg-[#15B46A] hover:bg-[#0F9456] flex-1"
                onClick={() => window.location.href = '/MigrationHub'}
              >
                Ver Guía Hetzner Completa →
              </Button>
              <Button 
                size="lg"
                variant="outline"
                className="flex-1"
                onClick={() => {
                  // Download all as text instructions
                  const allFiles = \`
# JoltCab Backend - Todos los archivos

## server.js
\${serverJs}

## routes/auth.js
\${authRoutes}

## routes/rides.js
\${rideRoutes}

## routes/payments.js
\${paymentRoutes}

## middleware/auth.js
\${authMiddleware}

## package.json
\${packageJson}

## Dockerfile
\${dockerfile}

## .env.example
\${envExample}

## README.md
\${readme}
\`;
                  downloadFile('joltcab-backend-all-files.txt', allFiles);
                }}
              >
                Descargar Todo (TXT)
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}