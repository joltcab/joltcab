import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * Seed initial email templates
 * Run this once after creating EmailTemplate entity
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    
    // Verify admin
    const user = await base44.auth.me();
    if (!user || user.role !== 'admin') {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const emailTemplates = [
      // ========================================
      // AUTHENTICATION
      // ========================================
      {
        template_key: 'welcome_user',
        subject: 'Welcome to JoltCab! 🚕',
        body_html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: linear-gradient(135deg, #15B46A 0%, #0F9456 100%); padding: 30px; text-align: center;">
              <h1 style="color: white; margin: 0;">Welcome to JoltCab!</h1>
            </div>
            <div style="padding: 30px; background: #f9f9f9;">
              <h2>Hi {{user_name}}! 👋</h2>
              <p style="font-size: 16px; line-height: 1.6;">
                Thanks for joining JoltCab - where you control your ride and your price!
              </p>
              <p style="font-size: 16px; line-height: 1.6;">
                You can now:
              </p>
              <ul style="font-size: 16px; line-height: 1.8;">
                <li>Request rides instantly</li>
                <li>Negotiate your fare with drivers</li>
                <li>Track your rides in real-time</li>
                <li>Pay cash, card, or use your wallet</li>
              </ul>
              <div style="text-align: center; margin: 30px 0;">
                <a href="{{app_url}}" style="background: #15B46A; color: white; padding: 15px 40px; text-decoration: none; border-radius: 25px; display: inline-block; font-weight: bold;">
                  Book Your First Ride
                </a>
              </div>
              <p style="font-size: 14px; color: #666;">
                Need help? Contact us at {{support_email}} or {{support_phone}}
              </p>
            </div>
            <div style="background: #333; color: white; padding: 20px; text-align: center; font-size: 12px;">
              © 2024 JoltCab. All rights reserved.
            </div>
          </div>
        `,
        body_text: 'Welcome to JoltCab {{user_name}}! Thanks for joining us.',
        variables: ['user_name', 'app_url', 'support_email', 'support_phone'],
        is_active: true,
        category: 'authentication'
      },
      
      {
        template_key: 'welcome_driver',
        subject: 'Welcome to JoltCab Driver! 🚗',
        body_html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: linear-gradient(135deg, #15B46A 0%, #0F9456 100%); padding: 30px; text-align: center;">
              <h1 style="color: white; margin: 0;">Welcome to JoltCab Driver!</h1>
            </div>
            <div style="padding: 30px; background: #f9f9f9;">
              <h2>Hi {{driver_name}}! 👋</h2>
              <p style="font-size: 16px; line-height: 1.6;">
                Congratulations on joining JoltCab as a driver partner!
              </p>
              <p style="font-size: 16px; line-height: 1.6;">
                <strong>Why JoltCab is different:</strong>
              </p>
              <ul style="font-size: 16px; line-height: 1.8;">
                <li><strong>85% Commission</strong> - Keep more of what you earn</li>
                <li><strong>Flexible Schedule</strong> - Drive when you want</li>
                <li><strong>Negotiate Fares</strong> - Counter-offer to match your needs</li>
                <li><strong>Weekly Payouts</strong> - Get paid every week</li>
              </ul>
              <div style="text-align: center; margin: 30px 0;">
                <a href="{{driver_app_url}}" style="background: #15B46A; color: white; padding: 15px 40px; text-decoration: none; border-radius: 25px; display: inline-block; font-weight: bold;">
                  Start Earning Now
                </a>
              </div>
              <p style="font-size: 14px; color: #666;">
                Questions? Contact driver support at {{support_email}}
              </p>
            </div>
            <div style="background: #333; color: white; padding: 20px; text-align: center; font-size: 12px;">
              © 2024 JoltCab. All rights reserved.
            </div>
          </div>
        `,
        body_text: 'Welcome to JoltCab Driver {{driver_name}}! Start earning today.',
        variables: ['driver_name', 'driver_app_url', 'support_email'],
        is_active: true,
        category: 'authentication'
      },
      
      {
        template_key: 'email_verification',
        subject: 'Verify your JoltCab email',
        body_html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: #15B46A; padding: 30px; text-align: center;">
              <h1 style="color: white; margin: 0;">Verify Your Email</h1>
            </div>
            <div style="padding: 30px; background: #f9f9f9;">
              <p style="font-size: 16px;">Hi {{user_name}},</p>
              <p style="font-size: 16px; line-height: 1.6;">
                Please verify your email address to complete your JoltCab registration.
              </p>
              <div style="background: white; padding: 20px; border-radius: 10px; text-align: center; margin: 20px 0;">
                <p style="font-size: 14px; color: #666; margin-bottom: 10px;">Your verification code:</p>
                <div style="font-size: 32px; font-weight: bold; color: #15B46A; letter-spacing: 5px;">
                  {{verification_code}}
                </div>
              </div>
              <p style="font-size: 14px; color: #666;">
                This code expires in 10 minutes. If you didn't request this, please ignore this email.
              </p>
            </div>
          </div>
        `,
        body_text: 'Your verification code: {{verification_code}}',
        variables: ['user_name', 'verification_code'],
        is_active: true,
        category: 'authentication'
      },
      
      {
        template_key: 'password_reset',
        subject: 'Reset your JoltCab password',
        body_html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: #15B46A; padding: 30px; text-align: center;">
              <h1 style="color: white; margin: 0;">Reset Your Password</h1>
            </div>
            <div style="padding: 30px; background: #f9f9f9;">
              <p style="font-size: 16px;">Hi {{user_name}},</p>
              <p style="font-size: 16px; line-height: 1.6;">
                We received a request to reset your password. Click the button below to create a new password:
              </p>
              <div style="text-align: center; margin: 30px 0;">
                <a href="{{reset_url}}" style="background: #15B46A; color: white; padding: 15px 40px; text-decoration: none; border-radius: 25px; display: inline-block; font-weight: bold;">
                  Reset Password
                </a>
              </div>
              <p style="font-size: 14px; color: #666;">
                This link expires in 1 hour. If you didn't request this, please ignore this email.
              </p>
            </div>
          </div>
        `,
        body_text: 'Reset your password: {{reset_url}}',
        variables: ['user_name', 'reset_url'],
        is_active: true,
        category: 'authentication'
      },
      
      // ========================================
      // RIDES
      // ========================================
      {
        template_key: 'ride_completed',
        subject: 'Your JoltCab ride receipt',
        body_html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: #15B46A; padding: 30px; text-align: center;">
              <h1 style="color: white; margin: 0;">Ride Completed ✅</h1>
            </div>
            <div style="padding: 30px; background: #f9f9f9;">
              <p style="font-size: 16px;">Hi {{user_name}},</p>
              <p style="font-size: 16px;">Thanks for riding with JoltCab!</p>
              
              <div style="background: white; padding: 20px; border-radius: 10px; margin: 20px 0;">
                <h3 style="color: #15B46A; margin-top: 0;">Trip Details</h3>
                <div style="border-bottom: 1px solid #eee; padding: 10px 0;">
                  <strong>From:</strong> {{pickup_location}}
                </div>
                <div style="border-bottom: 1px solid #eee; padding: 10px 0;">
                  <strong>To:</strong> {{dropoff_location}}
                </div>
                <div style="border-bottom: 1px solid #eee; padding: 10px 0;">
                  <strong>Driver:</strong> {{driver_name}}
                </div>
                <div style="border-bottom: 1px solid #eee; padding: 10px 0;">
                  <strong>Distance:</strong> {{distance}} km
                </div>
                <div style="border-bottom: 1px solid #eee; padding: 10px 0;">
                  <strong>Duration:</strong> {{duration}} min
                </div>
                <div style="padding: 10px 0; font-size: 20px; color: #15B46A;">
                  <strong>Total:</strong> ${{amount}}
                </div>
              </div>
              
              <div style="text-align: center; margin: 30px 0;">
                <a href="{{rate_url}}" style="background: #15B46A; color: white; padding: 15px 40px; text-decoration: none; border-radius: 25px; display: inline-block; font-weight: bold;">
                  Rate Your Driver
                </a>
              </div>
            </div>
          </div>
        `,
        body_text: 'Ride completed. Total: ${{amount}}',
        variables: ['user_name', 'pickup_location', 'dropoff_location', 'driver_name', 'distance', 'duration', 'amount', 'rate_url'],
        is_active: true,
        category: 'rides'
      },
      
      // ========================================
      // VERIFICATION
      // ========================================
      {
        template_key: 'driver_approved',
        subject: 'Congratulations! Your JoltCab application is approved 🎉',
        body_html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: linear-gradient(135deg, #15B46A 0%, #0F9456 100%); padding: 40px; text-align: center;">
              <div style="font-size: 60px; margin-bottom: 10px;">🎉</div>
              <h1 style="color: white; margin: 0;">You're Approved!</h1>
            </div>
            <div style="padding: 30px; background: #f9f9f9;">
              <p style="font-size: 18px; font-weight: bold;">Congratulations {{driver_name}}!</p>
              <p style="font-size: 16px; line-height: 1.6;">
                Your application to become a JoltCab driver has been approved. You can now start accepting rides and earning money!
              </p>
              <div style="background: white; padding: 20px; border-radius: 10px; margin: 20px 0;">
                <h3 style="color: #15B46A;">Next Steps:</h3>
                <ol style="font-size: 16px; line-height: 1.8;">
                  <li>Download the JoltCab Driver app</li>
                  <li>Go online and start receiving ride requests</li>
                  <li>Earn 85% commission on every ride</li>
                  <li>Get paid weekly to your bank account</li>
                </ol>
              </div>
              <div style="text-align: center; margin: 30px 0;">
                <a href="{{driver_app_url}}" style="background: #15B46A; color: white; padding: 15px 40px; text-decoration: none; border-radius: 25px; display: inline-block; font-weight: bold;">
                  Go Online Now
                </a>
              </div>
            </div>
          </div>
        `,
        body_text: 'Congratulations {{driver_name}}! You are approved to drive with JoltCab.',
        variables: ['driver_name', 'driver_app_url'],
        is_active: true,
        category: 'verification'
      },
      
      {
        template_key: 'driver_declined',
        subject: 'Update on your JoltCab application',
        body_html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: #15B46A; padding: 30px; text-align: center;">
              <h1 style="color: white; margin: 0;">Application Update</h1>
            </div>
            <div style="padding: 30px; background: #f9f9f9;">
              <p style="font-size: 16px;">Hi {{driver_name}},</p>
              <p style="font-size: 16px; line-height: 1.6;">
                Thank you for your interest in becoming a JoltCab driver. Unfortunately, we are unable to approve your application at this time.
              </p>
              <p style="font-size: 16px; line-height: 1.6;">
                <strong>Reason:</strong> {{reason}}
              </p>
              <p style="font-size: 16px; line-height: 1.6;">
                If you believe this is an error or would like more information, please contact our driver support team.
              </p>
              <div style="text-align: center; margin: 30px 0;">
                <a href="mailto:{{support_email}}" style="background: #15B46A; color: white; padding: 15px 40px; text-decoration: none; border-radius: 25px; display: inline-block; font-weight: bold;">
                  Contact Support
                </a>
              </div>
            </div>
          </div>
        `,
        body_text: 'Your JoltCab driver application was not approved. Reason: {{reason}}',
        variables: ['driver_name', 'reason', 'support_email'],
        is_active: true,
        category: 'verification'
      }
    ];

    // Check if already seeded
    const existing = await base44.asServiceRole.entities.EmailTemplate.list();
    if (existing.length > 0) {
      return Response.json({ 
        success: false, 
        message: 'Email templates already seeded',
        count: existing.length
      });
    }

    // Bulk create
    await base44.asServiceRole.entities.EmailTemplate.bulkCreate(emailTemplates);

    return Response.json({ 
      success: true, 
      message: 'Email templates seeded successfully',
      count: emailTemplates.length
    });

  } catch (error) {
    console.error('Seed email templates error:', error);
    return Response.json({ 
      success: false, 
      error: error.message 
    }, { status: 500 });
  }
});