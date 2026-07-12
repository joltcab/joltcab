import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * Send notification to admin
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    
    const { subject, message, type, data } = await req.json();

    // Get email settings for admin email
    const settings = await base44.asServiceRole.entities.EmailSettings.filter({ 
      config_key: 'smtp',
      is_active: true 
    });

    if (!settings || !settings[0] || !settings[0].admin_notification_email) {
      console.log('Admin notification email not configured');
      return Response.json({ success: false, error: 'Admin email not configured' });
    }

    const adminEmail = settings[0].admin_notification_email;

    // Determine emoji based on type
    const emojis = {
      new_driver: '🚗',
      new_registration: '👤',
      document_review: '📄',
      payment_issue: '💳',
      system_alert: '⚠️',
      ride_issue: '🚨',
      default: '📧'
    };
    const emoji = emojis[type] || emojis.default;

    // Format data for display
    let dataHtml = '';
    if (data) {
      dataHtml = '<div style="background: #f9f9f9; padding: 15px; border-radius: 5px; margin: 20px 0;"><h4 style="margin-top: 0;">Details:</h4><ul>';
      Object.keys(data).forEach(key => {
        dataHtml += `<li><strong>${key}:</strong> ${data[key]}</li>`;
      });
      dataHtml += '</ul></div>';
    }

    // Send email
    await base44.asServiceRole.functions.invoke('sendEmail', {
      to: adminEmail,
      subject: `${emoji} ${subject}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: #1a1a1a; padding: 20px; display:flex; align-items:center; gap:16px;">
            <img src="https://media.base44.com/images/public/68f7eae9d9887c2ac98e6d49/2b82d4556_generated_image.png" alt="SubeUp" width="48" height="48" style="border-radius:50%;flex-shrink:0;" />
            <h2 style="color: white; margin: 0;">${emoji} Admin Notification</h2>
          </div>
          <div style="background: white; padding: 30px; border: 1px solid #ddd;">
            <h3 style="color: #333;">${subject}</h3>
            <p style="color: #666; line-height: 1.6;">${message}</p>
            ${dataHtml}
            <p style="color: #999; font-size: 12px; margin-top: 30px; border-top: 1px solid #eee; padding-top: 20px;">
              This is an automated notification from SubeUp Admin System.<br>
              Time: ${new Date().toLocaleString()}
            </p>
          </div>
        </div>
      `
    });

    return Response.json({ success: true });

  } catch (error) {
    console.error('Notify admin error:', error);
    return Response.json({ success: false, error: error.message });
  }
});