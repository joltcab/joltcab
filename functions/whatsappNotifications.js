import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * WHATSAPP NOTIFICATIONS - Envía notificaciones por WhatsApp via Twilio
 */

const TWILIO_ACCOUNT_SID = Deno.env.get("TWILIO_ACCOUNT_SID");
const TWILIO_AUTH_TOKEN = Deno.env.get("TWILIO_AUTH_TOKEN");
const TWILIO_WHATSAPP_NUMBER = Deno.env.get("TWILIO_WHATSAPP_NUMBER") || "whatsapp:+14155238886";

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    const { to, message, media_url = null } = await req.json();

    if (!to || !message) {
      return Response.json({ error: 'Phone number and message required' }, { status: 400 });
    }

    // Asegurar formato whatsapp:+1234567890
    const formattedTo = to.startsWith('whatsapp:') ? to : `whatsapp:${to}`;

    // 1. Preparar datos para Twilio
    const twilioUrl = `https://api.twilio.com/2010-04-01/Accounts/${TWILIO_ACCOUNT_SID}/Messages.json`;
    
    const body = new URLSearchParams({
      From: TWILIO_WHATSAPP_NUMBER,
      To: formattedTo,
      Body: message
    });

    if (media_url) {
      body.append('MediaUrl', media_url);
    }

    // 2. Enviar mensaje via Twilio
    const response = await fetch(twilioUrl, {
      method: 'POST',
      headers: {
        'Authorization': 'Basic ' + btoa(`${TWILIO_ACCOUNT_SID}:${TWILIO_AUTH_TOKEN}`),
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: body.toString()
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || 'Twilio API error');
    }

    return Response.json({
      success: true,
      message_sid: result.sid,
      status: result.status,
      to: formattedTo
    });

  } catch (error) {
    console.error('WhatsApp notification error:', error);
    return Response.json({ 
      error: error.message || 'Failed to send WhatsApp message' 
    }, { status: 500 });
  }
});