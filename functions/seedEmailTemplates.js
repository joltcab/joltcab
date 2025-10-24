import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * Seed Email Templates
 * Populates default email templates
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    
    // Verify admin
    const user = await base44.auth.me();
    if (!user || user.role !== 'admin') {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const templates = [
      // Welcome Emails
      {
        template_key: 'welcome_user',
        subject: 'Welcome to JoltCab! 🚕',
        body_html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h1 style="color: #15B46A;">Welcome to JoltCab, {{user_name}}!</h1>
            <p>Thank you for joining JoltCab - Your Ride, Your Price.</p>
            <p>You can now book rides and negotiate your fare directly with drivers.</p>
            <a href="{{app_url}}" style="display: inline-block; padding: 12px 24px; background: #15B46A; color: white; text-decoration: none; border-radius: 8px; margin: 20px 0;">
              Book Your First Ride
            </a>
            <p>Need help? Contact us at <a href="mailto:support@joltcab.com">support@joltcab.com</a></p>
          </div>
        `,
        body_text: 'Welcome to JoltCab, {{user_name}}! Book your first ride now.',
        variables: ['user_name', 'app_url'],
        is_active: true,
        category: 'authentication'
      },
      
      {
        template_key: 'welcome_driver',
        subject: 'Welcome Driver! Start Earning with JoltCab 🚗',
        body_html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h1 style="color: #15B46A;">Welcome Driver {{driver_name}}!</h1>
            <p>Thank you for joining JoltCab as a driver partner.</p>
            <p>You can now start accepting rides and earn up to 85% of each fare.</p>
            <h3>Next Steps:</h3>
            <ol>
              <li>Complete your profile</li>
              <li>Upload required documents</li>
              <li>Wait for verification</li>
              <li>Start earning!</li>
            </ol>
            <a href="{{driver_url}}" style="display: inline-block; padding: 12px 24px; background: #15B46A; color: white; text-decoration: none; border-radius: 8px; margin: 20px 0;">
              Go to Driver Dashboard
            </a>
          </div>
        `,
        body_text: 'Welcome driver {{driver_name}}! Start earning with JoltCab.',
        variables: ['driver_name', 'driver_url'],
        is_active: true,
        category: 'authentication'
      },

      // Verification Emails
      {
        template_key: 'email_verification',
        subject: 'Verify Your Email - JoltCab',
        body_html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h1 style="color: #15B46A;">Verify Your Email</h1>
            <p>Hi {{user_name}},</p>
            <p>Please verify your email address by entering this code:</p>
            <div style="background: #f5f5f5; padding: 20px; text-align: center; font-size: 32px; font-weight: bold; letter-spacing: 8px; margin: 20px 0;">
              {{verification_code}}
            </div>
            <p>This code expires in 10 minutes.</p>
          </div>
        `,
        body_text: 'Verify your email with code: {{verification_code}}',
        variables: ['user_name', 'verification_code'],
        is_active: true,
        category: 'verification'
      },

      // Ride Emails
      {
        template_key: 'ride_completed',
        subject: 'Trip Receipt - JoltCab',
        body_html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h1 style="color: #15B46A;">Trip Completed</h1>
            <p>Hi {{user_name}},</p>
            <p>Thank you for riding with JoltCab!</p>
            <div style="background: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <h3>Trip Details</h3>
              <p><strong>From:</strong> {{pickup_location}}</p>
              <p><strong>To:</strong> {{dropoff_location}}</p>
              <p><strong>Distance:</strong> {{distance}} km</p>
              <p><strong>Duration:</strong> {{duration}} min</p>
              <p><strong>Driver:</strong> {{driver_name}}</p>
              <hr>
              <p style="font-size: 24px;"><strong>Total: ${{total_amount}}</strong></p>
            </div>
            <p>Please rate your experience!</p>
          </div>
        `,
        body_text: 'Trip completed. Total: ${{total_amount}}',
        variables: ['user_name', 'pickup_location', 'dropoff_location', 'distance', 'duration', 'driver_name', 'total_amount'],
        is_active: true,
        category: 'rides'
      },

      // Payment Emails
      {
        template_key: 'payment_receipt',
        subject: 'Payment Receipt - JoltCab',
        body_html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h1 style="color: #15B46A;">Payment Receipt</h1>
            <p>Hi {{user_name}},</p>
            <p>Your payment was processed successfully.</p>
            <div style="background: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <p><strong>Amount:</strong> ${{amount}}</p>
              <p><strong>Payment Method:</strong> {{payment_method}}</p>
              <p><strong>Transaction ID:</strong> {{transaction_id}}</p>
              <p><strong>Date:</strong> {{date}}</p>
            </div>
          </div>
        `,
        body_text: 'Payment receipt for ${{amount}}',
        variables: ['user_name', 'amount', 'payment_method', 'transaction_id', 'date'],
        is_active: true,
        category: 'payments'
      },

      // Driver Approval
      {
        template_key: 'driver_approved',
        subject: 'Congratulations! You\'re Approved 🎉',
        body_html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h1 style="color: #15B46A;">You're Approved!</h1>
            <p>Hi {{driver_name}},</p>
            <p>Congratulations! Your driver account has been approved.</p>
            <p>You can now start accepting rides and earning money.</p>
            <a href="{{driver_url}}" style="display: inline-block; padding: 12px 24px; background: #15B46A; color: white; text-decoration: none; border-radius: 8px; margin: 20px 0;">
              Start Accepting Rides
            </a>
          </div>
        `,
        body_text: 'Congratulations {{driver_name}}! You\'re approved.',
        variables: ['driver_name', 'driver_url'],
        is_active: true,
        category: 'verification'
      }
    ];

    let created = 0;
    let updated = 0;

    for (const template of templates) {
      const existing = await base44.asServiceRole.entities.EmailTemplate.filter({
        template_key: template.template_key
      });

      if (existing.length > 0) {
        await base44.asServiceRole.entities.EmailTemplate.update(existing[0].id, template);
        updated++;
      } else {
        await base44.asServiceRole.entities.EmailTemplate.create(template);
        created++;
      }
    }

    return Response.json({
      success: true,
      message: 'Email templates seeded successfully',
      stats: {
        created,
        updated,
        total: templates.length
      }
    });

  } catch (error) {
    console.error('Seed email templates error:', error);
    return Response.json({
      error: error.message
    }, { status: 500 });
  }
});