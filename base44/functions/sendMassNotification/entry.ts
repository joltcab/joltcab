import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * Send mass notification to multiple users
 * Supports: Push, Email, SMS
 * Batches requests to avoid rate limits
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    
    // Verify admin
    const user = await base44.auth.me();
    if (!user || user.role !== 'admin') {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { 
      recipient_emails, 
      title, 
      message, 
      channels 
    } = await req.json();

    if (!recipient_emails || recipient_emails.length === 0) {
      return Response.json({ error: 'No recipients specified' }, { status: 400 });
    }

    if (!title || !message) {
      return Response.json({ error: 'Title and message required' }, { status: 400 });
    }

    const results = {
      total: recipient_emails.length,
      push: { sent: 0, failed: 0 },
      email: { sent: 0, failed: 0 },
      sms: { sent: 0, failed: 0 }
    };

    // Batch size to avoid rate limits
    const BATCH_SIZE = 50;
    const batches = [];
    for (let i = 0; i < recipient_emails.length; i += BATCH_SIZE) {
      batches.push(recipient_emails.slice(i, i + BATCH_SIZE));
    }

    // Process each batch
    for (const batch of batches) {
      // Send to each user in batch
      await Promise.all(batch.map(async (email) => {
        const notificationChannels = [];
        
        if (channels.push) notificationChannels.push('push');
        if (channels.email) notificationChannels.push('email');
        if (channels.sms) notificationChannels.push('sms');

        try {
          const { data } = await base44.asServiceRole.functions.invoke('sendNotification', {
            user_email: email,
            type: 'info',
            title,
            message,
            channels: notificationChannels
          });

          // Count results by channel
          if (data.channels) {
            data.channels.forEach(ch => {
              if (ch.channel === 'push' && ch.status === 'sent') results.push.sent++;
              if (ch.channel === 'push' && ch.status === 'failed') results.push.failed++;
              
              if (ch.channel === 'email' && ch.status === 'sent') results.email.sent++;
              if (ch.channel === 'email' && ch.status === 'failed') results.email.failed++;
              
              if (ch.channel === 'sms' && ch.status === 'sent') results.sms.sent++;
              if (ch.channel === 'sms' && ch.status === 'failed') results.sms.failed++;
            });
          }
        } catch (error) {
          console.error(`Failed to send to ${email}:`, error);
          if (channels.push) results.push.failed++;
          if (channels.email) results.email.failed++;
          if (channels.sms) results.sms.failed++;
        }
      }));

      // Small delay between batches to respect rate limits
      if (batches.indexOf(batch) < batches.length - 1) {
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }

    return Response.json({
      success: true,
      results
    });

  } catch (error) {
    console.error('Mass notification error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});