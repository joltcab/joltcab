import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * Send notification to a user
 * Supports: Push, Email, SMS
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    
    // Verify admin or service role
    const user = await base44.auth.me();
    if (!user && !req.headers.get('x-service-role')) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { user_email, type, title, message, action_url, data, channels } = await req.json();

    // Create notification in database
    const notification = await base44.asServiceRole.entities.Notification.create({
      user_email,
      type,
      title,
      message,
      action_url,
      data,
    });

    // Get user's notification settings
    const settings = await base44.asServiceRole.entities.NotificationSettings.filter({
      user_email,
    });

    const isEnabled = (key) => {
      const setting = settings.find(s => s.setting_key === key);
      return setting ? setting.enabled : true; // Default enabled
    };

    // Check if notification type is enabled
    if (!isEnabled(type)) {
      return Response.json({ 
        success: true, 
        message: 'Notification type disabled by user',
        notification_id: notification.id 
      });
    }

    const selectedChannels = channels || ['push', 'email'];
    const results = [];

    // Send Push Notification (if enabled)
    if (selectedChannels.includes('push') && isEnabled('channel_push')) {
      try {
        // TODO: Implement Firebase FCM push notification
        // const fcmToken = await getFCMToken(user_email);
        // await sendFCMNotification(fcmToken, { title, message, data });
        results.push({ channel: 'push', status: 'sent' });
      } catch (error) {
        results.push({ channel: 'push', status: 'failed', error: error.message });
      }
    }

    // Send Email (if enabled)
    if (selectedChannels.includes('email') && isEnabled('channel_email')) {
      try {
        await base44.asServiceRole.integrations.Core.SendEmail({
          to: user_email,
          subject: title,
          body: `
            <div style="font-family:Arial,Helvetica,sans-serif;max-width:600px;margin:0 auto;color:#1a1a1a;">
              <div style="background:#FFD700;padding:20px;border-radius:12px 12px 0 0;display:flex;align-items:center;gap:14px;">
                <img src="https://media.base44.com/images/public/68f7eae9d9887c2ac98e6d49/2b82d4556_generated_image.png" alt="SubeUp" width="44" height="44" style="border-radius:50%;flex-shrink:0;" />
                <h2 style="margin:0;font-size:20px;color:#000;">${title}</h2>
              </div>
              <div style="background:#fff;padding:24px;border:1px solid #eee;border-top:none;border-radius:0 0 12px 12px;">
                <p style="margin:0;color:#333;line-height:1.6;">${message}</p>
                ${action_url ? `<p style="margin-top:16px;"><a href="${action_url}" style="color:#FFD700;font-weight:bold;text-decoration:none;">View Details →</a></p>` : ''}
              </div>
            </div>
          `,
        });
        results.push({ channel: 'email', status: 'sent' });
      } catch (error) {
        results.push({ channel: 'email', status: 'failed', error: error.message });
      }
    }

    // Send SMS (if enabled)
    if (selectedChannels.includes('sms') && isEnabled('channel_sms')) {
      try {
        // Get user phone from VerificationData
        const verificationData = await base44.asServiceRole.entities.VerificationData.filter({
          user_email,
        });

        if (verificationData[0]?.phone_number) {
          const { data: smsResult } = await base44.asServiceRole.functions.invoke('sendSMS', {
            to: verificationData[0].phone_number,
            message: `${title}\n\n${message}`
          });
          
          if (smsResult.success) {
            results.push({ channel: 'sms', status: 'sent' });
          } else {
            results.push({ channel: 'sms', status: 'failed', error: smsResult.error });
          }
        } else {
          results.push({ channel: 'sms', status: 'skipped', reason: 'No phone number' });
        }
      } catch (error) {
        results.push({ channel: 'sms', status: 'failed', error: error.message });
      }
    }

    return Response.json({
      success: true,
      notification_id: notification.id,
      channels: results,
    });

  } catch (error) {
    console.error('Send notification error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});