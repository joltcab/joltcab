import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * Seed initial SMS templates
 * Run this once after creating SMSTemplate entity
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    
    // Verify admin
    const user = await base44.auth.me();
    if (!user || user.role !== 'admin') {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const smsTemplates = [
      {
        template_key: 'phone_verification',
        message: 'Your JoltCab verification code is: {{code}}. Valid for 10 minutes.',
        variables: ['code'],
        is_active: true,
        category: 'authentication',
        char_count: 60
      },
      {
        template_key: 'ride_accepted',
        message: '{{driver_name}} accepted your ride! ETA: {{eta}} min. Track: {{tracking_url}}',
        variables: ['driver_name', 'eta', 'tracking_url'],
        is_active: true,
        category: 'rides',
        char_count: 70
      },
      {
        template_key: 'ride_completed',
        message: 'Ride completed. Total: ${{amount}}. Rate your driver: {{rate_url}}',
        variables: ['amount', 'rate_url'],
        is_active: true,
        category: 'rides',
        char_count: 65
      },
      {
        template_key: 'driver_arrived',
        message: 'Your driver {{driver_name}} has arrived at pickup location.',
        variables: ['driver_name'],
        is_active: true,
        category: 'rides',
        char_count: 55
      },
      {
        template_key: 'ride_cancelled',
        message: 'Your JoltCab ride was cancelled. Need help? Call {{support_phone}}',
        variables: ['support_phone'],
        is_active: true,
        category: 'rides',
        char_count: 60
      },
      {
        template_key: 'password_reset',
        message: 'Reset your JoltCab password: {{reset_url}} (expires in 1 hour)',
        variables: ['reset_url'],
        is_active: true,
        category: 'authentication',
        char_count: 65
      },
      {
        template_key: 'promo_code',
        message: 'Special offer! Use code {{promo_code}} for {{discount}} off your next ride. Valid until {{expiry_date}}.',
        variables: ['promo_code', 'discount', 'expiry_date'],
        is_active: true,
        category: 'notifications',
        char_count: 85
      },
      {
        template_key: 'account_suspended',
        message: 'Your JoltCab account has been suspended. Contact support: {{support_phone}}',
        variables: ['support_phone'],
        is_active: true,
        category: 'notifications',
        char_count: 70
      }
    ];

    // Check if already seeded
    const existing = await base44.asServiceRole.entities.SMSTemplate.list();
    if (existing.length > 0) {
      return Response.json({ 
        success: false, 
        message: 'SMS templates already seeded',
        count: existing.length
      });
    }

    // Bulk create
    await base44.asServiceRole.entities.SMSTemplate.bulkCreate(smsTemplates);

    return Response.json({ 
      success: true, 
      message: 'SMS templates seeded successfully',
      count: smsTemplates.length
    });

  } catch (error) {
    console.error('Seed SMS templates error:', error);
    return Response.json({ 
      success: false, 
      error: error.message 
    }, { status: 500 });
  }
});