import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';
import twilio from 'npm:twilio@4.19.0';

/**
 * Send SMS using Twilio
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    
    const { to, message } = await req.json();

    if (!to || !message) {
      return Response.json({ error: 'Missing required fields: to, message' }, { status: 400 });
    }

    // Get Twilio credentials from environment
    const accountSid = Deno.env.get('TWILIO_ACCOUNT_SID');
    const authToken = Deno.env.get('TWILIO_AUTH_TOKEN');
    const twilioNumber = Deno.env.get('TWILIO_PHONE_NUMBER');

    if (!accountSid || !authToken || !twilioNumber) {
      return Response.json({ error: 'Twilio not configured' }, { status: 500 });
    }

    // Initialize Twilio client
    const client = twilio(accountSid, authToken);

    // Send SMS
    const sms = await client.messages.create({
      body: message,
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