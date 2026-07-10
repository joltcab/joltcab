import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';
import nodemailer from 'npm:nodemailer@6.9.7';

/**
 * Send test email to verify SMTP configuration
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    
    // Verify admin
    const user = await base44.auth.me();
    if (!user || user.role !== 'admin') {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { to, smtp_config } = await req.json();

    if (!to) {
      return Response.json({ error: 'Test email address required' }, { status: 400 });
    }

    const config = smtp_config;

    // Create transporter
    const transporter = nodemailer.createTransport({
      host: config.smtp_host,
      port: config.smtp_port,
      secure: config.use_ssl,
      auth: {
        user: config.smtp_user,
        pass: config.smtp_password_encrypted,
      },
    });

    // Verify connection
    await transporter.verify();

    // Send test email
    const info = await transporter.sendMail({
      from: `"${config.sender_name}" <${config.sender_email}>`,
      replyTo: config.reply_to_email || config.sender_email,
      to,
      subject: '✅ JoltCab Email Test - Configuration Successful',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #15B46A 0%, #0F9456 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
            <h1 style="color: white; margin: 0;">🎉 Email Configuration Successful!</h1>
          </div>
          <div style="background: #f5f5f5; padding: 30px; border-radius: 0 0 10px 10px;">
            <p style="font-size: 16px; color: #333;">Congratulations! Your SMTP configuration is working correctly.</p>
            
            <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <h3 style="color: #15B46A; margin-top: 0;">Configuration Details:</h3>
              <ul style="color: #666; line-height: 1.8;">
                <li><strong>SMTP Host:</strong> ${config.smtp_host}</li>
                <li><strong>SMTP Port:</strong> ${config.smtp_port}</li>
                <li><strong>Sender Email:</strong> ${config.sender_email}</li>
                <li><strong>Sender Name:</strong> ${config.sender_name}</li>
                <li><strong>SSL/TLS:</strong> ${config.use_ssl ? 'SSL' : 'TLS'}</li>
              </ul>
            </div>

            <p style="color: #666;">You can now send emails to your users for:</p>
            <ul style="color: #666;">
              <li>Email verification codes</li>
              <li>Ride notifications</li>
              <li>Payment receipts</li>
              <li>Driver verifications</li>
              <li>And more!</li>
            </ul>

            <p style="color: #999; font-size: 12px; margin-top: 30px; border-top: 1px solid #ddd; padding-top: 20px;">
              This is an automated test email from JoltCab.<br>
              If you didn't request this test, please ignore it.
            </p>
          </div>
        </div>
      `,
      text: `
JoltCab Email Test

Congratulations! Your SMTP configuration is working correctly.

Configuration Details:
- SMTP Host: ${config.smtp_host}
- SMTP Port: ${config.smtp_port}
- Sender Email: ${config.sender_email}
- Sender Name: ${config.sender_name}

You can now send emails to your users!
      `,
    });

    return Response.json({ 
      success: true, 
      message: 'Test email sent successfully!',
      message_id: info.messageId
    });

  } catch (error) {
    console.error('Test email error:', error);
    return Response.json({ 
      success: false,
      error: error.message || 'Failed to send test email. Please check your SMTP configuration.'
    }, { status: 500 });
  }
});