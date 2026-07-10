import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';
import twilio from 'npm:twilio@4.19.0';

/**
 * Send SMS using Twilio
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    
    const { to, message, template_key, variables } = await req.json();

    if (!to || (!message && !template_key)) {
      return Response.json({ error: 'Missing required fields: to, message or template_key' }, { status: 400 });
    }

    // Get Twilio credentials from environment
    const accountSid = Deno.env.get('TWILIO_ACCOUNT_SID');
    const authToken = Deno.env.get('TWILIO_AUTH_TOKEN');
    const twilioNumber = Deno.env.get('TWILIO_PHONE_NUMBER');

    if (!accountSid || !authToken || !twilioNumber) {
      return Response.json({ error: 'Twilio not configured' }, { status: 500 });
    }

    // Get template if specified
    let smsMessage = message;

    if (template_key) {
      const templates = await base44.asServiceRole.entities.SMSTemplate.filter({ 
        template_key,
        is_active: true 
      });

      if (templates && templates[0]) {
        const template = templates[0];
        smsMessage = template.message;

        // Replace variables
        if (variables) {
          Object.keys(variables).forEach(key => {
            const regex = new RegExp(`{{${key}}}`, 'g');
            smsMessage = smsMessage.replace(regex, variables[key]);
          });
        }
      }
    }

    // Initialize Twilio client
    const client = twilio(accountSid, authToken);

    // Send SMS
    const sms = await client.messages.create({
      body: smsMessage,
      from: twilioNumber,
      to: to
    });

    return Response.json({ 
      success: true, 
      sid: sms.sid,
      status: sms.status
    });

  } catch (error) {
    console.error('Send SMS error:', error);
    return Response.json({ 
      success: false,
      error: error.message 
    }, { status: 500 });
  }
});