import twilio from 'npm:twilio@5.3.5';

/**
 * Twilio Configuration
 * SMS and Phone services
 */

let twilioClient = null;

export function getTwilio() {
  if (!twilioClient) {
    const accountSid = Deno.env.get('TWILIO_ACCOUNT_SID');
    const authToken = Deno.env.get('TWILIO_AUTH_TOKEN');
    
    if (!accountSid || !authToken) {
      console.warn('⚠️  Twilio not configured');
      console.warn('   Set TWILIO_ACCOUNT_SID and TWILIO_AUTH_TOKEN');
      return null;
    }

    try {
      twilioClient = twilio(accountSid, authToken);
      console.log('✓ Twilio initialized for SMS/Voice');
    } catch (error) {
      console.error('✗ Error initializing Twilio:', error.message);
      return null;
    }
  }
  
  return twilioClient;
}

export async function sendSMS(to, message) {
  const client = getTwilio();
  const fromNumber = Deno.env.get('TWILIO_PHONE_NUMBER');
  
  if (!client || !fromNumber) {
    throw new Error('Twilio not configured');
  }

  try {
    const result = await client.messages.create({
      body: message,
      from: fromNumber,
      to: to
    });
    
    return {
      success: true,
      sid: result.sid,
      status: result.status
    };
  } catch (error) {
    console.error('SMS send error:', error.message);
    throw error;
  }
}

export async function sendVerificationCode(to, code) {
  const message = `Your JoltCab verification code is: ${code}. Valid for 10 minutes.`;
  return await sendSMS(to, message);
}

export async function verifyWebhook(signature, url, params) {
  const authToken = Deno.env.get('TWILIO_AUTH_TOKEN');
  
  if (!authToken) {
    throw new Error('Twilio auth token not configured');
  }

  return twilio.validateRequest(authToken, signature, url, params);
}

export default {
  getTwilio,
  sendSMS,
  sendVerificationCode,
  verifyWebhook
};