/**
 * Email Configuration
 * Sends emails using Base44's email integration or custom SMTP
 */

import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * Send email using system configuration
 */
export async function sendEmail(req, { to, subject, body, from_name = 'JoltCab' }) {
  try {
    const base44 = createClientFromRequest(req);
    
    // Get email settings from SystemConfiguration
    const configs = await base44.asServiceRole.entities.EmailSettings.list();
    const emailSettings = configs[0];
    
    if (!emailSettings || !emailSettings.is_active) {
      console.warn('Email system not configured or inactive');
      
      // Fallback to Base44 Core email
      return await base44.integrations.Core.SendEmail({
        from_name,
        to,
        subject,
        body
      });
    }

    // Use custom SMTP if configured
    if (emailSettings.smtp_host && emailSettings.smtp_user) {
      return await sendViaCustomSMTP(emailSettings, { to, subject, body, from_name });
    }

    // Fallback to Base44 Core
    return await base44.integrations.Core.SendEmail({
      from_name,
      to,
      subject,
      body
    });
    
  } catch (error) {
    console.error('Error sending email:', error);
    throw error;
  }
}

/**
 * Send via custom SMTP
 */
async function sendViaCustomSMTP(settings, { to, subject, body, from_name }) {
  // This would require a Deno SMTP library
  // For now, we'll use a simple fetch to a backend email service
  // In production, you'd implement full SMTP here
  
  console.log('Custom SMTP not implemented yet, using Base44 Core');
  throw new Error('Custom SMTP requires additional setup');
}

/**
 * Send templated email
 */
export async function sendTemplateEmail(req, templateKey, to, variables = {}) {
  try {
    const base44 = createClientFromRequest(req);
    
    // Get template
    const templates = await base44.asServiceRole.entities.EmailTemplate.filter({
      template_key: templateKey,
      is_active: true
    });
    
    if (!templates[0]) {
      throw new Error(`Email template not found: ${templateKey}`);
    }
    
    const template = templates[0];
    
    // Replace variables in subject and body
    let subject = template.subject;
    let body = template.body_html;
    
    Object.entries(variables).forEach(([key, value]) => {
      const placeholder = `{{${key}}}`;
      subject = subject.replace(new RegExp(placeholder, 'g'), value);
      body = body.replace(new RegExp(placeholder, 'g'), value);
    });
    
    return await sendEmail(req, {
      to,
      subject,
      body,
      from_name: 'JoltCab'
    });
    
  } catch (error) {
    console.error('Error sending template email:', error);
    throw error;
  }
}

/**
 * Send verification email
 */
export async function sendVerificationEmail(req, to, code, name) {
  return await sendTemplateEmail(req, 'email_verification', to, {
    user_name: name,
    code: code,
    app_name: 'JoltCab'
  });
}

/**
 * Send welcome email
 */
export async function sendWelcomeEmail(req, to, name, role = 'user') {
  const templateKey = `welcome_${role}`;
  return await sendTemplateEmail(req, templateKey, to, {
    user_name: name,
    app_name: 'JoltCab'
  });
}

export default {
  sendEmail,
  sendTemplateEmail,
  sendVerificationEmail,
  sendWelcomeEmail
};