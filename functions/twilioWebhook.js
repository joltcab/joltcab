import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * TWILIO WEBHOOK - Handle incoming SMS/WhatsApp messages
 * Events:
 * - SMS received
 * - WhatsApp message received
 * - Delivery status updates
 * 
 * Setup: Configure webhook in Twilio Console
 * URL: https://your-app.base44.com/functions/twilioWebhook
 */

const TWILIO_AUTH_TOKEN = Deno.env.get("TWILIO_AUTH_TOKEN");

Deno.serve(async (req) => {
  try {
    const formData = await req.formData();
    
    const from = formData.get('From'); // User phone number
    const to = formData.get('To'); // Twilio number
    const body = formData.get('Body'); // Message content
    const messageType = formData.get('MessagingServiceSid') ? 'sms' : 'whatsapp';
    const messageSid = formData.get('MessageSid');
    const status = formData.get('SmsStatus') || formData.get('MessageStatus');

    console.log(`Received ${messageType} from ${from}: ${body}`);

    if (!from || !body) {
      return new Response('Missing parameters', { status: 400 });
    }

    const base44 = createClientFromRequest(req);

    // Find user by phone number
    const users = await base44.asServiceRole.entities.User.filter({
      phone: from
    });

    let user = users[0];

    // If no user found, create temporary user
    if (!user) {
      user = await base44.asServiceRole.entities.User.create({
        email: `${from.replace(/\+/g, '')}@sms.joltcab.com`,
        full_name: `SMS User ${from}`,
        phone: from,
        role: 'user',
        status: 'active'
      });

      // Send welcome message
      await base44.asServiceRole.functions.invoke('whatsappNotifications', {
        to: from,
        message: `Welcome to JoltCab! 🚕\n\nSend "HELP" to see available commands.\nSend "RIDE" to book a ride.`
      });

      return new Response('OK', { status: 200 });
    }

    // Parse message commands
    const messageLower = body.toLowerCase().trim();

    // HELP command
    if (messageLower === 'help' || messageLower === 'ayuda') {
      const helpMessage = `🚕 *JoltCab Commands*

RIDE - Book a ride
STATUS - Check current ride
BALANCE - Check wallet balance
HISTORY - View recent rides
HELP - Show this message

Or just chat with our AI assistant!`;

      await base44.asServiceRole.functions.invoke('whatsappNotifications', {
        to: from,
        message: helpMessage
      });

      return new Response('OK', { status: 200 });
    }

    // RIDE command
    if (messageLower === 'ride' || messageLower === 'viaje') {
      const rideMessage = `🚗 *Book a Ride*

Please send your request in this format:

FROM: [pickup address]
TO: [destination address]
OFFER: $[your price offer]

Example:
FROM: Atlanta Airport
TO: Downtown Atlanta
OFFER: $35`;

      await base44.asServiceRole.functions.invoke('whatsappNotifications', {
        to: from,
        message: rideMessage
      });

      return new Response('OK', { status: 200 });
    }

    // STATUS command
    if (messageLower === 'status' || messageLower === 'estado') {
      const activeRides = await base44.asServiceRole.entities.Ride.filter({
        passenger_email: user.email
      });

      const active = activeRides.find(r => 
        r.status === 'requested' || r.status === 'accepted' || r.status === 'in_progress'
      );

      if (!active) {
        await base44.asServiceRole.functions.invoke('whatsappNotifications', {
          to: from,
          message: 'You have no active rides.\n\nSend "RIDE" to book one!'
        });
      } else {
        const statusEmoji = {
          requested: '⏳',
          accepted: '✅',
          in_progress: '🚗'
        };

        const statusText = {
          requested: 'Searching for driver...',
          accepted: 'Driver assigned!',
          in_progress: 'On the way!'
        };

        const message = `${statusEmoji[active.status]} *${statusText[active.status]}*

FROM: ${active.pickup_location}
TO: ${active.dropoff_location}
PRICE: $${active.agreed_price || active.passenger_offer}
${active.driver_email ? `DRIVER: ${active.driver_email}` : ''}`;

        await base44.asServiceRole.functions.invoke('whatsappNotifications', {
          to: from,
          message
        });
      }

      return new Response('OK', { status: 200 });
    }

    // BALANCE command
    if (messageLower === 'balance' || messageLower === 'saldo') {
      const wallets = await base44.asServiceRole.entities.Wallet.filter({
        user_email: user.email
      });

      const balance = wallets[0]?.balance || 0;

      await base44.asServiceRole.functions.invoke('whatsappNotifications', {
        to: from,
        message: `💰 *Your Balance*\n\n$${balance.toFixed(2)} USD`
      });

      return new Response('OK', { status: 200 });
    }

    // HISTORY command
    if (messageLower === 'history' || messageLower === 'historial') {
      const rides = await base44.asServiceRole.entities.Ride.filter({
        passenger_email: user.email,
        status: 'completed'
      });

      const recent = rides.slice(0, 5);

      if (recent.length === 0) {
        await base44.asServiceRole.functions.invoke('whatsappNotifications', {
          to: from,
          message: 'No completed rides yet.'
        });
      } else {
        let historyMessage = '📝 *Recent Rides*\n\n';
        
        recent.forEach((ride, index) => {
          const date = new Date(ride.created_date).toLocaleDateString();
          historyMessage += `${index + 1}. ${ride.pickup_location} → ${ride.dropoff_location}\n`;
          historyMessage += `   $${ride.agreed_price} | ${date}\n\n`;
        });

        await base44.asServiceRole.functions.invoke('whatsappNotifications', {
          to: from,
          message: historyMessage
        });
      }

      return new Response('OK', { status: 200 });
    }

    // Parse ride booking format
    if (body.toUpperCase().includes('FROM:') && body.toUpperCase().includes('TO:')) {
      await base44.asServiceRole.functions.invoke('whatsappBooking', {
        user_email: user.email,
        phone: from,
        message: body
      });

      return new Response('OK', { status: 200 });
    }

    // Otherwise, use AI chatbot
    const { data: aiResponse } = await base44.asServiceRole.functions.invoke('aiSupportChatbot', {
      message: body,
      conversation_history: []
    });

    await base44.asServiceRole.functions.invoke('whatsappNotifications', {
      to: from,
      message: aiResponse?.response || "Sorry, I didn't understand that. Send HELP to see available commands."
    });

    return new Response('OK', { status: 200 });

  } catch (error) {
    console.error('Twilio webhook error:', error);
    return new Response('Error', { status: 500 });
  }
});