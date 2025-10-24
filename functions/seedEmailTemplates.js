import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * SEED EMAIL TEMPLATES - Populate database with modern email templates
 * Run once to initialize all email templates
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const admin = await base44.auth.me();

    if (!admin || admin.role !== 'admin') {
      return Response.json({ error: 'Admin access required' }, { status: 403 });
    }

    const templates = [
      // Welcome emails
      {
        template_key: 'welcome_user',
        subject: 'Welcome to {{app_name}}! 🎉',
        body_html: getWelcomeUserTemplate(),
        body_text: 'Welcome to {{app_name}}! We\'re excited to have you on board.',
        variables: ['user_name', 'app_name'],
        category: 'authentication',
        is_active: true
      },
      {
        template_key: 'welcome_driver',
        subject: 'Welcome to {{app_name}} Driver Partner Program! 🚗',
        body_html: getWelcomeDriverTemplate(),
        body_text: 'Welcome as a driver partner!',
        variables: ['user_name', 'app_name'],
        category: 'authentication',
        is_active: true
      },
      {
        template_key: 'welcome_dispatcher',
        subject: 'Welcome to {{app_name}} Dispatcher Portal! 📡',
        body_html: getWelcomeDispatcherTemplate(),
        body_text: 'Welcome to the dispatcher portal!',
        variables: ['user_name', 'dispatcher_name', 'app_name'],
        category: 'authentication',
        is_active: true
      },
      {
        template_key: 'welcome_corporate',
        subject: 'Welcome to {{app_name}} Corporate Program! 💼',
        body_html: getWelcomeCorporateTemplate(),
        body_text: 'Welcome to corporate program!',
        variables: ['user_name', 'company_name', 'app_name'],
        category: 'authentication',
        is_active: true
      },
      {
        template_key: 'welcome_hotel',
        subject: 'Welcome to {{app_name}} Hotel Partnership! 🏨',
        body_html: getWelcomeHotelTemplate(),
        body_text: 'Welcome to hotel partnership!',
        variables: ['user_name', 'hotel_name', 'app_name'],
        category: 'authentication',
        is_active: true
      },

      // Verification emails
      {
        template_key: 'email_verification',
        subject: 'Verify your email - {{app_name}}',
        body_html: getEmailVerificationTemplate(),
        body_text: 'Your verification code is: {{code}}',
        variables: ['user_name', 'code', 'expiry_minutes', 'app_name'],
        category: 'authentication',
        is_active: true
      },
      {
        template_key: 'phone_verification',
        subject: 'Phone verification code - {{app_name}}',
        body_html: getPhoneVerificationTemplate(),
        body_text: 'Your phone verification code is: {{code}}',
        variables: ['user_name', 'code', 'app_name'],
        category: 'authentication',
        is_active: true
      },
      {
        template_key: 'password_reset',
        subject: 'Reset your password - {{app_name}}',
        body_html: getPasswordResetTemplate(),
        body_text: 'Click the link to reset your password.',
        variables: ['user_name', 'reset_link', 'app_name'],
        category: 'authentication',
        is_active: true
      },

      // Ride notifications
      {
        template_key: 'ride_request',
        subject: 'New ride request - {{app_name}}',
        body_html: getRideRequestTemplate(),
        body_text: 'You have a new ride request.',
        variables: ['driver_name', 'pickup_location', 'dropoff_location', 'passenger_name', 'app_name'],
        category: 'rides',
        is_active: true
      },
      {
        template_key: 'ride_accepted',
        subject: 'Your ride has been accepted! 🚗',
        body_html: getRideAcceptedTemplate(),
        body_text: 'Your ride has been accepted by a driver.',
        variables: ['passenger_name', 'driver_name', 'driver_phone', 'vehicle_info', 'eta', 'app_name'],
        category: 'rides',
        is_active: true
      },
      {
        template_key: 'ride_completed',
        subject: 'Ride completed - Thank you! ⭐',
        body_html: getRideCompletedTemplate(),
        body_text: 'Your ride has been completed.',
        variables: ['passenger_name', 'driver_name', 'amount', 'pickup_location', 'dropoff_location', 'app_name'],
        category: 'rides',
        is_active: true
      },
      {
        template_key: 'ride_cancelled',
        subject: 'Ride cancelled - {{app_name}}',
        body_html: getRideCancelledTemplate(),
        body_text: 'Your ride has been cancelled.',
        variables: ['user_name', 'reason', 'app_name'],
        category: 'rides',
        is_active: true
      },

      // Payment notifications
      {
        template_key: 'payment_receipt',
        subject: 'Payment receipt - {{app_name}}',
        body_html: getPaymentReceiptTemplate(),
        body_text: 'Your payment receipt.',
        variables: ['user_name', 'amount', 'payment_method', 'transaction_id', 'app_name'],
        category: 'payments',
        is_active: true
      },
      {
        template_key: 'user_invoice',
        subject: 'Your ride invoice - {{app_name}}',
        body_html: getUserInvoiceTemplate(),
        body_text: 'Your ride invoice.',
        variables: ['user_name', 'ride_details', 'fare_breakdown', 'total', 'app_name'],
        category: 'payments',
        is_active: true
      },
      {
        template_key: 'driver_invoice',
        subject: 'Trip summary - {{app_name}}',
        body_html: getDriverInvoiceTemplate(),
        body_text: 'Your trip summary.',
        variables: ['driver_name', 'ride_details', 'earnings_breakdown', 'total', 'app_name'],
        category: 'payments',
        is_active: true
      },

      // Driver verification
      {
        template_key: 'driver_approved',
        subject: 'Congratulations! You\'re approved to drive 🎉',
        body_html: getDriverApprovedTemplate(),
        body_text: 'Your driver application has been approved!',
        variables: ['driver_name', 'app_name'],
        category: 'verification',
        is_active: true
      },
      {
        template_key: 'driver_rejected',
        subject: 'Driver application update - {{app_name}}',
        body_html: getDriverRejectedTemplate(),
        body_text: 'Your driver application status has been updated.',
        variables: ['driver_name', 'reason', 'app_name'],
        category: 'verification',
        is_active: true
      },
      {
        template_key: 'document_approved',
        subject: 'Document approved - {{app_name}}',
        body_html: getDocumentApprovedTemplate(),
        body_text: 'Your document has been approved.',
        variables: ['user_name', 'document_type', 'app_name'],
        category: 'verification',
        is_active: true
      },
      {
        template_key: 'document_rejected',
        subject: 'Document requires attention - {{app_name}}',
        body_html: getDocumentRejectedTemplate(),
        body_text: 'Your document needs to be resubmitted.',
        variables: ['user_name', 'document_type', 'reason', 'app_name'],
        category: 'verification',
        is_active: true
      },
      {
        template_key: 'document_expiring',
        subject: '⚠️ Document expiring soon - {{app_name}}',
        body_html: getDocumentExpiringTemplate(),
        body_text: 'Your document is expiring soon.',
        variables: ['user_name', 'document_type', 'expiry_date', 'days_remaining', 'app_name'],
        category: 'verification',
        is_active: true
      },

      // Account notifications
      {
        template_key: 'account_suspended',
        subject: 'Account suspended - {{app_name}}',
        body_html: getAccountSuspendedTemplate(),
        body_text: 'Your account has been suspended.',
        variables: ['user_name', 'reason', 'app_name'],
        category: 'notifications',
        is_active: true
      },
      {
        template_key: 'promo_code',
        subject: 'Special offer just for you! 🎁',
        body_html: getPromoCodeTemplate(),
        body_text: 'You have a special promo code!',
        variables: ['user_name', 'promo_code', 'discount', 'expiry_date', 'app_name'],
        category: 'notifications',
        is_active: true
      },

      // Reports
      {
        template_key: 'daily_report',
        subject: 'Daily Report - {{date}}',
        body_html: getDailyReportTemplate(),
        body_text: 'Your daily report.',
        variables: ['admin_name', 'date', 'total_rides', 'total_revenue', 'active_drivers', 'app_name'],
        category: 'notifications',
        is_active: true
      },
      {
        template_key: 'weekly_report',
        subject: 'Weekly Report - {{week}}',
        body_html: getWeeklyReportTemplate(),
        body_text: 'Your weekly report.',
        variables: ['admin_name', 'week', 'total_rides', 'total_revenue', 'growth', 'app_name'],
        category: 'notifications',
        is_active: true
      }
    ];

    let created = 0;
    let updated = 0;

    for (const template of templates) {
      // Check if template exists
      const existing = await base44.asServiceRole.entities.EmailTemplate.filter({
        template_key: template.template_key
      });

      if (existing && existing.length > 0) {
        // Update existing
        await base44.asServiceRole.entities.EmailTemplate.update(existing[0].id, template);
        updated++;
      } else {
        // Create new
        await base44.asServiceRole.entities.EmailTemplate.create(template);
        created++;
      }
    }

    return Response.json({
      success: true,
      message: `Email templates seeded successfully`,
      created,
      updated,
      total: templates.length
    });

  } catch (error) {
    console.error('Seed email templates error:', error);
    return Response.json({
      success: false,
      error: error.message
    }, { status: 500 });
  }
});

// Template generators with modern, responsive HTML
function getBaseTemplate(content) {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Email</title>
    <style>
        body { 
            margin: 0; 
            padding: 0; 
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            background-color: #f5f5f5;
        }
        .email-container {
            max-width: 600px;
            margin: 0 auto;
            background-color: #ffffff;
        }
        .header {
            background: linear-gradient(135deg, #15B46A 0%, #0F9456 100%);
            padding: 40px 20px;
            text-align: center;
        }
        .header h1 {
            color: #ffffff;
            margin: 0;
            font-size: 28px;
        }
        .content {
            padding: 40px 30px;
        }
        .button {
            display: inline-block;
            padding: 14px 32px;
            background: linear-gradient(135deg, #15B46A 0%, #0F9456 100%);
            color: #ffffff !important;
            text-decoration: none;
            border-radius: 8px;
            font-weight: 600;
            margin: 20px 0;
        }
        .footer {
            background-color: #f9f9f9;
            padding: 30px;
            text-align: center;
            color: #666666;
            font-size: 14px;
        }
        .footer a {
            color: #15B46A;
            text-decoration: none;
        }
        @media only screen and (max-width: 600px) {
            .content { padding: 20px 15px; }
            .header h1 { font-size: 24px; }
        }
    </style>
</head>
<body>
    <div class="email-container">
        ${content}
    </div>
</body>
</html>
  `;
}

function getWelcomeUserTemplate() {
  return getBaseTemplate(`
    <div class="header">
        <h1>🎉 Welcome to JoltCab!</h1>
    </div>
    <div class="content">
        <h2 style="color: #333;">Hi {{user_name}},</h2>
        <p style="color: #666; line-height: 1.6; font-size: 16px;">
            Welcome to JoltCab! We're thrilled to have you on board. 
            You're now ready to start booking rides at prices you negotiate.
        </p>
        <p style="color: #666; line-height: 1.6; font-size: 16px;">
            <strong>Why JoltCab?</strong>
        </p>
        <ul style="color: #666; line-height: 1.8;">
            <li>🤝 Negotiate your own fare</li>
            <li>⚡ Fast and reliable service</li>
            <li>✅ Verified drivers</li>
            <li>📱 Easy to use platform</li>
        </ul>
        <a href="#" class="button">Book Your First Ride</a>
        <p style="color: #999; font-size: 14px; margin-top: 30px;">
            Need help? Contact our support team anytime.
        </p>
    </div>
    <div class="footer">
        <p>© 2024 JoltCab. All rights reserved.</p>
        <p>
            <a href="#">Terms</a> | 
            <a href="#">Privacy</a> | 
            <a href="#">Help Center</a>
        </p>
    </div>
  `);
}

function getWelcomeDriverTemplate() {
  return getBaseTemplate(`
    <div class="header">
        <h1>🚗 Welcome Driver Partner!</h1>
    </div>
    <div class="content">
        <h2 style="color: #333;">Welcome {{user_name}},</h2>
        <p style="color: #666; line-height: 1.6; font-size: 16px;">
            Congratulations on joining JoltCab as a driver partner! 
            You're now part of a platform that puts you in control.
        </p>
        <p style="color: #666; line-height: 1.6; font-size: 16px;">
            <strong>Next Steps:</strong>
        </p>
        <ol style="color: #666; line-height: 1.8;">
            <li>Complete your profile verification</li>
            <li>Upload required documents</li>
            <li>Start accepting rides</li>
        </ol>
        <a href="#" class="button">Complete Profile</a>
        <div style="background: #f9f9f9; padding: 20px; border-radius: 8px; margin-top: 20px;">
            <p style="margin: 0; color: #666;">
                <strong>💰 Earn More:</strong> Keep 85% of every fare!
            </p>
        </div>
    </div>
    <div class="footer">
        <p>© 2024 JoltCab. All rights reserved.</p>
    </div>
  `);
}

function getWelcomeDispatcherTemplate() {
  return getBaseTemplate(`
    <div class="header">
        <h1>📡 Welcome to Dispatcher Portal!</h1>
    </div>
    <div class="content">
        <h2 style="color: #333;">Hi {{user_name}},</h2>
        <p style="color: #666; line-height: 1.6; font-size: 16px;">
            Welcome to JoltCab Dispatcher Portal! 
            Your account for <strong>{{dispatcher_name}}</strong> is being reviewed.
        </p>
        <p style="color: #666; line-height: 1.6;">
            Once approved, you'll be able to:
        </p>
        <ul style="color: #666; line-height: 1.8;">
            <li>📲 Create rides for customers</li>
            <li>🗺️ Manage active trips</li>
            <li>💰 Track earnings</li>
            <li>📊 View detailed reports</li>
        </ul>
        <p style="color: #999; font-size: 14px; margin-top: 30px;">
            We'll notify you once your account is activated.
        </p>
    </div>
    <div class="footer">
        <p>© 2024 JoltCab. All rights reserved.</p>
    </div>
  `);
}

function getWelcomeCorporateTemplate() {
  return getBaseTemplate(`
    <div class="header">
        <h1>💼 Welcome to Corporate Program!</h1>
    </div>
    <div class="content">
        <h2 style="color: #333;">Hi {{user_name}},</h2>
        <p style="color: #666; line-height: 1.6; font-size: 16px;">
            Welcome to JoltCab Corporate Program! 
            Your company <strong>{{company_name}}</strong> is now set up.
        </p>
        <p style="color: #666; line-height: 1.6;">
            <strong>Benefits:</strong>
        </p>
        <ul style="color: #666; line-height: 1.8;">
            <li>📊 Centralized billing</li>
            <li>👥 Manage employee rides</li>
            <li>💳 Flexible payment options</li>
            <li>📈 Detailed usage reports</li>
        </ul>
        <a href="#" class="button">Access Dashboard</a>
    </div>
    <div class="footer">
        <p>© 2024 JoltCab. All rights reserved.</p>
    </div>
  `);
}

function getWelcomeHotelTemplate() {
  return getBaseTemplate(`
    <div class="header">
        <h1>🏨 Welcome Hotel Partner!</h1>
    </div>
    <div class="content">
        <h2 style="color: #333;">Hi {{user_name}},</h2>
        <p style="color: #666; line-height: 1.6; font-size: 16px;">
            Welcome to JoltCab Hotel Partnership! 
            <strong>{{hotel_name}}</strong> is now connected.
        </p>
        <p style="color: #666; line-height: 1.6;">
            Provide seamless transportation for your guests:
        </p>
        <ul style="color: #666; line-height: 1.8;">
            <li>🚖 Quick guest bookings</li>
            <li>⭐ 5-star service</li>
            <li>📱 Simple interface</li>
            <li>💰 Earn commission</li>
        </ul>
        <a href="#" class="button">Start Booking</a>
    </div>
    <div class="footer">
        <p>© 2024 JoltCab. All rights reserved.</p>
    </div>
  `);
}

function getEmailVerificationTemplate() {
  return getBaseTemplate(`
    <div class="header">
        <h1>📧 Verify Your Email</h1>
    </div>
    <div class="content">
        <h2 style="color: #333;">Hi {{user_name}},</h2>
        <p style="color: #666; line-height: 1.6; font-size: 16px;">
            Please verify your email address using the code below:
        </p>
        <div style="background: #f9f9f9; padding: 30px; border-radius: 8px; text-align: center; margin: 30px 0;">
            <div style="font-size: 36px; font-weight: bold; color: #15B46A; letter-spacing: 8px;">
                {{code}}
            </div>
        </div>
        <p style="color: #999; font-size: 14px;">
            This code will expire in {{expiry_minutes}} minutes.
        </p>
        <p style="color: #999; font-size: 14px;">
            If you didn't request this, please ignore this email.
        </p>
    </div>
    <div class="footer">
        <p>© 2024 JoltCab. All rights reserved.</p>
    </div>
  `);
}

function getPhoneVerificationTemplate() {
  return getBaseTemplate(`
    <div class="header">
        <h1>📱 Phone Verification</h1>
    </div>
    <div class="content">
        <h2 style="color: #333;">Hi {{user_name}},</h2>
        <p style="color: #666; line-height: 1.6; font-size: 16px;">
            Your phone verification code is:
        </p>
        <div style="background: #f9f9f9; padding: 30px; border-radius: 8px; text-align: center; margin: 30px 0;">
            <div style="font-size: 36px; font-weight: bold; color: #15B46A; letter-spacing: 8px;">
                {{code}}
            </div>
        </div>
        <p style="color: #999; font-size: 14px;">
            Enter this code in the app to verify your phone number.
        </p>
    </div>
    <div class="footer">
        <p>© 2024 JoltCab. All rights reserved.</p>
    </div>
  `);
}

function getPasswordResetTemplate() {
  return getBaseTemplate(`
    <div class="header">
        <h1>🔒 Reset Your Password</h1>
    </div>
    <div class="content">
        <h2 style="color: #333;">Hi {{user_name}},</h2>
        <p style="color: #666; line-height: 1.6; font-size: 16px;">
            We received a request to reset your password. 
            Click the button below to create a new password:
        </p>
        <a href="{{reset_link}}" class="button">Reset Password</a>
        <p style="color: #999; font-size: 14px; margin-top: 30px;">
            This link will expire in 1 hour.
        </p>
        <p style="color: #999; font-size: 14px;">
            If you didn't request this, please ignore this email.
        </p>
    </div>
    <div class="footer">
        <p>© 2024 JoltCab. All rights reserved.</p>
    </div>
  `);
}

function getRideRequestTemplate() {
  return getBaseTemplate(`
    <div class="header">
        <h1>🚗 New Ride Request!</h1>
    </div>
    <div class="content">
        <h2 style="color: #333;">Hi {{driver_name}},</h2>
        <p style="color: #666; line-height: 1.6; font-size: 16px;">
            You have a new ride request from <strong>{{passenger_name}}</strong>
        </p>
        <div style="background: #f9f9f9; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <p style="margin: 10px 0; color: #666;">
                <strong>📍 Pickup:</strong><br>
                {{pickup_location}}
            </p>
            <p style="margin: 10px 0; color: #666;">
                <strong>📍 Dropoff:</strong><br>
                {{dropoff_location}}
            </p>
        </div>
        <a href="#" class="button">View Details</a>
    </div>
    <div class="footer">
        <p>© 2024 JoltCab. All rights reserved.</p>
    </div>
  `);
}

function getRideAcceptedTemplate() {
  return getBaseTemplate(`
    <div class="header">
        <h1>✅ Ride Accepted!</h1>
    </div>
    <div class="content">
        <h2 style="color: #333;">Great news {{passenger_name}}!</h2>
        <p style="color: #666; line-height: 1.6; font-size: 16px;">
            Your ride has been accepted by <strong>{{driver_name}}</strong>
        </p>
        <div style="background: #f9f9f9; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <p style="margin: 10px 0; color: #666;">
                <strong>Driver:</strong> {{driver_name}}<br>
                <strong>Phone:</strong> {{driver_phone}}<br>
                <strong>Vehicle:</strong> {{vehicle_info}}<br>
                <strong>ETA:</strong> {{eta}} minutes
            </p>
        </div>
        <a href="#" class="button">Track Driver</a>
    </div>
    <div class="footer">
        <p>© 2024 JoltCab. All rights reserved.</p>
    </div>
  `);
}

function getRideCompletedTemplate() {
  return getBaseTemplate(`
    <div class="header">
        <h1>⭐ Ride Completed!</h1>
    </div>
    <div class="content">
        <h2 style="color: #333;">Thank you {{passenger_name}}!</h2>
        <p style="color: #666; line-height: 1.6; font-size: 16px;">
            Your ride with <strong>{{driver_name}}</strong> is complete.
        </p>
        <div style="background: #f9f9f9; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <p style="margin: 10px 0; color: #666;">
                <strong>From:</strong> {{pickup_location}}<br>
                <strong>To:</strong> {{dropoff_location}}<br>
                <strong>Total:</strong> <span style="color: #15B46A; font-size: 20px; font-weight: bold;">${{amount}}</span>
            </p>
        </div>
        <a href="#" class="button">Rate Your Driver</a>
        <p style="color: #999; font-size: 14px; margin-top: 20px;">
            Your invoice will be sent separately.
        </p>
    </div>
    <div class="footer">
        <p>© 2024 JoltCab. All rights reserved.</p>
    </div>
  `);
}

function getRideCancelledTemplate() {
  return getBaseTemplate(`
    <div class="header">
        <h1>❌ Ride Cancelled</h1>
    </div>
    <div class="content">
        <h2 style="color: #333;">Hi {{user_name}},</h2>
        <p style="color: #666; line-height: 1.6; font-size: 16px;">
            Your ride has been cancelled.
        </p>
        <div style="background: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 20px 0;">
            <p style="margin: 0; color: #856404;">
                <strong>Reason:</strong> {{reason}}
            </p>
        </div>
        <a href="#" class="button">Book Another Ride</a>
    </div>
    <div class="footer">
        <p>© 2024 JoltCab. All rights reserved.</p>
    </div>
  `);
}

function getPaymentReceiptTemplate() {
  return getBaseTemplate(`
    <div class="header">
        <h1>💳 Payment Receipt</h1>
    </div>
    <div class="content">
        <h2 style="color: #333;">Hi {{user_name}},</h2>
        <p style="color: #666; line-height: 1.6; font-size: 16px;">
            Your payment has been processed successfully.
        </p>
        <div style="background: #f9f9f9; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <p style="margin: 10px 0; color: #666;">
                <strong>Amount:</strong> <span style="color: #15B46A; font-size: 24px; font-weight: bold;">${{amount}}</span><br>
                <strong>Payment Method:</strong> {{payment_method}}<br>
                <strong>Transaction ID:</strong> {{transaction_id}}
            </p>
        </div>
        <p style="color: #999; font-size: 14px;">
            Keep this receipt for your records.
        </p>
    </div>
    <div class="footer">
        <p>© 2024 JoltCab. All rights reserved.</p>
    </div>
  `);
}

function getUserInvoiceTemplate() {
  return getBaseTemplate(`
    <div class="header">
        <h1>🧾 Your Ride Invoice</h1>
    </div>
    <div class="content">
        <h2 style="color: #333;">Hi {{user_name}},</h2>
        <p style="color: #666; line-height: 1.6;">
            Here's your detailed invoice:
        </p>
        <div style="background: #f9f9f9; padding: 20px; border-radius: 8px; margin: 20px 0;">
            {{ride_details}}
            <hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0;">
            {{fare_breakdown}}
            <hr style="border: none; border-top: 2px solid #15B46A; margin: 20px 0;">
            <p style="margin: 0; text-align: right;">
                <strong style="font-size: 20px; color: #15B46A;">Total: ${{total}}</strong>
            </p>
        </div>
        <a href="#" class="button">Download PDF</a>
    </div>
    <div class="footer">
        <p>© 2024 JoltCab. All rights reserved.</p>
    </div>
  `);
}

function getDriverInvoiceTemplate() {
  return getBaseTemplate(`
    <div class="header">
        <h1>💰 Trip Summary</h1>
    </div>
    <div class="content">
        <h2 style="color: #333;">Hi {{driver_name}},</h2>
        <p style="color: #666; line-height: 1.6;">
            Here's your trip summary and earnings:
        </p>
        <div style="background: #f9f9f9; padding: 20px; border-radius: 8px; margin: 20px 0;">
            {{ride_details}}
            <hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0;">
            {{earnings_breakdown}}
            <hr style="border: none; border-top: 2px solid #15B46A; margin: 20px 0;">
            <p style="margin: 0; text-align: right;">
                <strong style="font-size: 20px; color: #15B46A;">Your Earnings: ${{total}}</strong>
            </p>
        </div>
        <a href="#" class="button">View Dashboard</a>
    </div>
    <div class="footer">
        <p>© 2024 JoltCab. All rights reserved.</p>
    </div>
  `);
}

function getDriverApprovedTemplate() {
  return getBaseTemplate(`
    <div class="header">
        <h1>🎉 You're Approved!</h1>
    </div>
    <div class="content">
        <h2 style="color: #333;">Congratulations {{driver_name}}!</h2>
        <p style="color: #666; line-height: 1.6; font-size: 16px;">
            Your driver application has been approved! 
            You can now start accepting rides and earning money.
        </p>
        <div style="background: #d4edda; border-left: 4px solid #28a745; padding: 15px; margin: 20px 0;">
            <p style="margin: 0; color: #155724;">
                <strong>✅ All Documents Verified</strong><br>
                You're all set to start driving!
            </p>
        </div>
        <a href="#" class="button">Start Driving</a>
        <p style="color: #999; font-size: 14px; margin-top: 20px;">
            Go online in the driver app to start receiving ride requests.
        </p>
    </div>
    <div class="footer">
        <p>© 2024 JoltCab. All rights reserved.</p>
    </div>
  `);
}

function getDriverRejectedTemplate() {
  return getBaseTemplate(`
    <div class="header">
        <h1>📋 Application Update</h1>
    </div>
    <div class="content">
        <h2 style="color: #333;">Hi {{driver_name}},</h2>
        <p style="color: #666; line-height: 1.6; font-size: 16px;">
            Thank you for your interest in becoming a JoltCab driver. 
            Unfortunately, we're unable to approve your application at this time.
        </p>
        <div style="background: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 20px 0;">
            <p style="margin: 0; color: #856404;">
                <strong>Reason:</strong> {{reason}}
            </p>
        </div>
        <p style="color: #666; line-height: 1.6;">
            If you believe this is an error or have questions, 
            please contact our support team.
        </p>
        <a href="#" class="button">Contact Support</a>
    </div>
    <div class="footer">
        <p>© 2024 JoltCab. All rights reserved.</p>
    </div>
  `);
}

function getDocumentApprovedTemplate() {
  return getBaseTemplate(`
    <div class="header">
        <h1>✅ Document Approved</h1>
    </div>
    <div class="content">
        <h2 style="color: #333;">Good news {{user_name}}!</h2>
        <p style="color: #666; line-height: 1.6; font-size: 16px;">
            Your <strong>{{document_type}}</strong> has been approved.
        </p>
        <div style="background: #d4edda; border-left: 4px solid #28a745; padding: 15px; margin: 20px 0;">
            <p style="margin: 0; color: #155724;">
                <strong>✅ Verified Successfully</strong>
            </p>
        </div>
        <a href="#" class="button">View Profile</a>
    </div>
    <div class="footer">
        <p>© 2024 JoltCab. All rights reserved.</p>
    </div>
  `);
}

function getDocumentRejectedTemplate() {
  return getBaseTemplate(`
    <div class="header">
        <h1>⚠️ Document Needs Attention</h1>
    </div>
    <div class="content">
        <h2 style="color: #333;">Hi {{user_name}},</h2>
        <p style="color: #666; line-height: 1.6; font-size: 16px;">
            Your <strong>{{document_type}}</strong> requires resubmission.
        </p>
        <div style="background: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 20px 0;">
            <p style="margin: 0; color: #856404;">
                <strong>Reason:</strong> {{reason}}
            </p>
        </div>
        <p style="color: #666; line-height: 1.6;">
            Please upload a new document to continue.
        </p>
        <a href="#" class="button">Upload Document</a>
    </div>
    <div class="footer">
        <p>© 2024 JoltCab. All rights reserved.</p>
    </div>
  `);
}

function getDocumentExpiringTemplate() {
  return getBaseTemplate(`
    <div class="header">
        <h1>⚠️ Document Expiring Soon</h1>
    </div>
    <div class="content">
        <h2 style="color: #333;">Hi {{user_name}},</h2>
        <p style="color: #666; line-height: 1.6; font-size: 16px;">
            Your <strong>{{document_type}}</strong> will expire in <strong>{{days_remaining}} days</strong>.
        </p>
        <div style="background: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 20px 0;">
            <p style="margin: 0; color: #856404;">
                <strong>Expiry Date:</strong> {{expiry_date}}
            </p>
        </div>
        <p style="color: #666; line-height: 1.6;">
            Please upload a renewed document to avoid service interruption.
        </p>
        <a href="#" class="button">Update Document</a>
    </div>
    <div class="footer">
        <p>© 2024 JoltCab. All rights reserved.</p>
    </div>
  `);
}

function getAccountSuspendedTemplate() {
  return getBaseTemplate(`
    <div class="header" style="background: linear-gradient(135deg, #dc3545 0%, #c82333 100%);">
        <h1>🚫 Account Suspended</h1>
    </div>
    <div class="content">
        <h2 style="color: #333;">Hi {{user_name}},</h2>
        <p style="color: #666; line-height: 1.6; font-size: 16px;">
            Your account has been temporarily suspended.
        </p>
        <div style="background: #f8d7da; border-left: 4px solid #dc3545; padding: 15px; margin: 20px 0;">
            <p style="margin: 0; color: #721c24;">
                <strong>Reason:</strong> {{reason}}
            </p>
        </div>
        <p style="color: #666; line-height: 1.6;">
            If you believe this is an error, please contact support immediately.
        </p>
        <a href="#" class="button" style="background: #dc3545;">Contact Support</a>
    </div>
    <div class="footer">
        <p>© 2024 JoltCab. All rights reserved.</p>
    </div>
  `);
}

function getPromoCodeTemplate() {
  return getBaseTemplate(`
    <div class="header">
        <h1>🎁 Special Offer!</h1>
    </div>
    <div class="content">
        <h2 style="color: #333;">Hi {{user_name}},</h2>
        <p style="color: #666; line-height: 1.6; font-size: 16px;">
            We have a special offer just for you!
        </p>
        <div style="background: linear-gradient(135deg, #15B46A 0%, #0F9456 100%); padding: 30px; border-radius: 8px; text-align: center; margin: 30px 0;">
            <p style="color: #ffffff; margin: 0 0 10px 0;">Use promo code:</p>
            <div style="font-size: 32px; font-weight: bold; color: #ffffff; letter-spacing: 4px; background: rgba(255,255,255,0.2); padding: 15px; border-radius: 8px;">
                {{promo_code}}
            </div>
            <p style="color: #ffffff; margin: 15px 0 0 0; font-size: 20px; font-weight: bold;">
                {{discount}} OFF
            </p>
        </div>
        <p style="color: #999; font-size: 14px; text-align: center;">
            Valid until {{expiry_date}}
        </p>
        <a href="#" class="button">Book a Ride</a>
    </div>
    <div class="footer">
        <p>© 2024 JoltCab. All rights reserved.</p>
    </div>
  `);
}

function getDailyReportTemplate() {
  return getBaseTemplate(`
    <div class="header">
        <h1>📊 Daily Report</h1>
    </div>
    <div class="content">
        <h2 style="color: #333;">Hi {{admin_name}},</h2>
        <p style="color: #666; line-height: 1.6;">
            Here's your daily report for <strong>{{date}}</strong>:
        </p>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin: 20px 0;">
            <div style="background: #f9f9f9; padding: 20px; border-radius: 8px; text-align: center;">
                <div style="font-size: 32px; font-weight: bold; color: #15B46A;">{{total_rides}}</div>
                <div style="color: #666; font-size: 14px;">Total Rides</div>
            </div>
            <div style="background: #f9f9f9; padding: 20px; border-radius: 8px; text-align: center;">
                <div style="font-size: 32px; font-weight: bold; color: #15B46A;">${{total_revenue}}</div>
                <div style="color: #666; font-size: 14px;">Revenue</div>
            </div>
        </div>
        <div style="background: #f9f9f9; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <p style="margin: 5px 0; color: #666;">
                <strong>Active Drivers:</strong> {{active_drivers}}
            </p>
        </div>
        <a href="#" class="button">View Full Report</a>
    </div>
    <div class="footer">
        <p>© 2024 JoltCab. All rights reserved.</p>
    </div>
  `);
}

function getWeeklyReportTemplate() {
  return getBaseTemplate(`
    <div class="header">
        <h1>📈 Weekly Report</h1>
    </div>
    <div class="content">
        <h2 style="color: #333;">Hi {{admin_name}},</h2>
        <p style="color: #666; line-height: 1.6;">
            Your weekly summary for <strong>{{week}}</strong>:
        </p>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin: 20px 0;">
            <div style="background: #f9f9f9; padding: 20px; border-radius: 8px; text-align: center;">
                <div style="font-size: 32px; font-weight: bold; color: #15B46A;">{{total_rides}}</div>
                <div style="color: #666; font-size: 14px;">Total Rides</div>
            </div>
            <div style="background: #f9f9f9; padding: 20px; border-radius: 8px; text-align: center;">
                <div style="font-size: 32px; font-weight: bold; color: #15B46A;">${{total_revenue}}</div>
                <div style="color: #666; font-size: 14px;">Revenue</div>
            </div>
        </div>
        <div style="background: #d4edda; border-left: 4px solid #28a745; padding: 15px; margin: 20px 0;">
            <p style="margin: 0; color: #155724;">
                <strong>Growth:</strong> {{growth}}% vs last week
            </p>
        </div>
        <a href="#" class="button">View Analytics</a>
    </div>
    <div class="footer">
        <p>© 2024 JoltCab. All rights reserved.</p>
    </div>
  `);
}