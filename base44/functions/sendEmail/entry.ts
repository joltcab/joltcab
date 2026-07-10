import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';
import nodemailer from 'npm:nodemailer@6.9.7';

/**
 * Send email using configured SMTP settings
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    
    const { to, subject, html, text, template_key, variables } = await req.json();

    if (!to || !subject) {
      return Response.json({ error: 'Missing required fields: to, subject' }, { status: 400 });
    }

    // Get email settings
    const settings = await base44.asServiceRole.entities.EmailSettings.filter({ 
      config_key: 'smtp',
      is_active: true 
    });

    if (!settings || settings.length === 0) {
      return Response.json({ error: 'Email system not configured' }, { status: 500 });
    }

    const config = settings[0];

    // Check daily limit
    const today = new Date().toISOString().split('T')[0];
    if (config.last_reset_date !== today) {
      // Reset counter
      await base44.asServiceRole.entities.EmailSettings.update(config.id, {
        emails_sent_today: 0,
        last_reset_date: today
      });
      config.emails_sent_today = 0;
    }

    if (config.emails_sent_today >= config.daily_limit) {
      return Response.json({ error: 'Daily email limit reached' }, { status: 429 });
    }

    // Test mode - just log
    if (config.test_mode) {
      console.log('TEST MODE - Email would be sent:', { to, subject, html: html?.substring(0, 100) });
      return Response.json({ 
        success: true, 
        message: 'Test mode - email logged to console',
        test_mode: true 
      });
    }

    // Get template if specified
    let emailHtml = html;
    let emailText = text;
    let emailSubject = subject;

    if (template_key) {
      const templates = await base44.asServiceRole.entities.EmailTemplate.filter({ 
        template_key,
        is_active: true 
      });

      if (templates && templates[0]) {
        const template = templates[0];
        emailSubject = template.subject;
        emailHtml = template.body_html;
        emailText = template.body_text;

        // Replace variables
        if (variables) {
          Object.keys(variables).forEach(key => {
            const regex = new RegExp(`{{${key}}}`, 'g');
            emailSubject = emailSubject.replace(regex, variables[key]);
            emailHtml = emailHtml.replace(regex, variables[key]);
            if (emailText) emailText = emailText.replace(regex, variables[key]);
          });
        }
      }
    }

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

    // Send email
    const info = await transporter.sendMail({
      from: `"${config.sender_name}" <${config.sender_email}>`,
      replyTo: config.reply_to_email || config.sender_email,
      to,
      subject: emailSubject,
      text: emailText,
      html: emailHtml,
    });

    // Update counter
    await base44.asServiceRole.entities.EmailSettings.update(config.id, {
      emails_sent_today: config.emails_sent_today + 1
    });

    return Response.json({ 
      success: true, 
      message_id: info.messageId,
      emails_sent_today: config.emails_sent_today + 1
    });

  } catch (error) {
    console.error('Send email error:', error);
    return Response.json({ 
      success: false,
      error: error.message 
    }, { status: 500 });
  }
});