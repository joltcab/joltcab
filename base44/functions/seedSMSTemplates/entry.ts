import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * Seed SMS Templates
 * Populates default SMS templates (max 160 chars)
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
        message: 'Driver {{driver_name}} accepted your ride! ETA: {{eta}} min. Track: {{track_url}}',
        variables: ['driver_name', 'eta', 'track_url'],
        is_active: true,
        category: 'rides',
        char_count: 80
      },
      
      {
        template_key: 'driver_arrived',
        message: 'Your driver {{driver_name}} has arrived at pickup location!',
        variables: ['driver_name'],
        is_active: true,
        category: 'rides',
        char_count: 55
      },
      
      {
        template_key: 'ride_completed',
        message: 'Trip completed! Total: ${{amount}}. Thank you for riding with JoltCab. Rate your experience: {{rating_url}}',
        variables: ['amount', 'rating_url'],
        is_active: true,
        category: 'rides',
        char_count: 100
      },
      
      {
        template_key: 'payment_receipt',
        message: 'Payment of ${{amount}} received for trip #{{trip_id}}. Receipt: {{receipt_url}}',
        variables: ['amount', 'trip_id', 'receipt_url'],
        is_active: true,
        category: 'payments',
        char_count: 75
      },
      
      {
        template_key: 'ride_cancelled',
        message: 'Your ride has been cancelled. Refund of ${{amount}} will be processed within 3-5 business days.',
        variables: ['amount'],
        is_active: true,
        category: 'rides',
        char_count: 90
      },
      
      {
        template_key: 'promo_code',
        message: 'Use promo code {{code}} and get {{discount}}% off your next ride! Valid until {{expiry}}.',
        variables: ['code', 'discount', 'expiry'],
        is_active: true,
        category: 'notifications',
        char_count: 85
      },
      
      {
        template_key: 'password_reset',
        message: 'Reset your JoltCab password: {{reset_url}} (Link expires in 1 hour)',
        variables: ['reset_url'],
        is_active: true,
        category: 'authentication',
        char_count: 75
      }
    ];

    let created = 0;
    let updated = 0;

    for (const template of templates) {
      const existing = await base44.asServiceRole.entities.SMSTemplate.filter({
        template_key: template.template_key
      });

      if (existing.length > 0) {
        await base44.asServiceRole.entities.SMSTemplate.update(existing[0].id, template);
        updated++;
      } else {
        await base44.asServiceRole.entities.SMSTemplate.create(template);
        created++;
      }
    }

    return Response.json({
      success: true,
      message: 'SMS templates seeded successfully',
      stats: {
        created,
        updated,
        total: templates.length
      }
    });

  } catch (error) {
    console.error('Seed SMS templates error:', error);
    return Response.json({
      error: error.message
    }, { status: 500 });
  }
});