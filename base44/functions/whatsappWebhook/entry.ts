import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * WHATSAPP WEBHOOK - Recibe mensajes de WhatsApp via Twilio
 * Procesa:
 * - Solicitudes de viaje
 * - Consultas de estado
 * - Preguntas frecuentes
 * - Comandos especiales
 */

const TWILIO_AUTH_TOKEN = Deno.env.get("TWILIO_AUTH_TOKEN");

Deno.serve(async (req) => {
  try {
    // Webhook de Twilio no requiere autenticación de usuario
    // pero debemos verificar que viene de Twilio
    
    const formData = await req.formData();
    
    const from = formData.get('From'); // Número del usuario
    const body = formData.get('Body'); // Mensaje
    const profileName = formData.get('ProfileName'); // Nombre de WhatsApp

    if (!from || !body) {
      return new Response('Missing parameters', { status: 400 });
    }

    const base44 = createClientFromRequest(req);

    // 1. Buscar usuario por teléfono
    const users = await base44.asServiceRole.entities.User.filter({
      phone: from
    });

    let user = users[0];

    // 2. Si no existe usuario, crear uno nuevo
    if (!user) {
      user = await base44.asServiceRole.entities.User.create({
        email: `${from.replace('+', '')}@whatsapp.joltcab.net`,
        full_name: profileName || 'WhatsApp User',
        phone: from,
        role: 'user',
        status: 'active'
      });

      // Enviar mensaje de bienvenida
      await base44.functions.invoke('whatsappNotifications', {
        to: from,
        message: `¡Bienvenido a JoltCab! 🚕\n\nEnvía "VIAJE" para solicitar un viaje.\nEnvía "AYUDA" para ver los comandos disponibles.`
      });

      return new Response('OK', { status: 200 });
    }

    // 3. Analizar el mensaje
    const messageLower = body.toLowerCase().trim();

    // Comandos especiales
    if (messageLower === 'ayuda' || messageLower === 'help') {
      const helpMessage = `📱 *Comandos JoltCab*

🚕 *VIAJE* - Solicitar un viaje
📍 *ESTADO* - Ver viaje activo
💰 *SALDO* - Ver saldo de wallet
📝 *HISTORIAL* - Ver últimos viajes
❓ *AYUDA* - Ver este mensaje

O simplemente escribe tu mensaje y nuestro asistente IA te ayudará.`;

      await base44.functions.invoke('whatsappNotifications', {
        to: from,
        message: helpMessage
      });

      return new Response('OK', { status: 200 });
    }

    if (messageLower === 'viaje' || messageLower === 'ride') {
      const bookingMessage = `🚕 *Solicitar Viaje*

Por favor envía tu solicitud en el siguiente formato:

📍 *Desde:* [dirección de recogida]
📍 *Hasta:* [dirección de destino]
💰 *Mi oferta:* [precio] (opcional)

Ejemplo:
Desde: Aeropuerto Atlanta
Hasta: Lenox Square Mall
Mi oferta: $25`;

      await base44.functions.invoke('whatsappNotifications', {
        to: from,
        message: bookingMessage
      });

      return new Response('OK', { status: 200 });
    }

    if (messageLower === 'estado' || messageLower === 'status') {
      // Buscar viaje activo
      const activeRides = await base44.asServiceRole.entities.Ride.filter({
        passenger_email: user.email
      });

      const active = activeRides.find(r => 
        r.status === 'requested' || r.status === 'accepted' || r.status === 'in_progress'
      );

      if (!active) {
        await base44.functions.invoke('whatsappNotifications', {
          to: from,
          message: '❌ No tienes viajes activos.\n\nEnvía "VIAJE" para solicitar uno.'
        });
      } else {
        const statusEmoji = {
          requested: '⏳',
          accepted: '✅',
          in_progress: '🚗'
        };

        const statusText = {
          requested: 'Buscando conductor...',
          accepted: 'Conductor asignado',
          in_progress: 'En camino'
        };

        const message = `${statusEmoji[active.status]} *${statusText[active.status]}*

📍 Desde: ${active.pickup_location}
📍 Hasta: ${active.dropoff_location}
💰 Precio: $${active.agreed_price || active.passenger_offer}
${active.driver_email ? `👨‍✈️ Conductor: ${active.driver_email}` : ''}`;

        await base44.functions.invoke('whatsappNotifications', {
          to: from,
          message
        });
      }

      return new Response('OK', { status: 200 });
    }

    if (messageLower === 'saldo' || messageLower === 'balance') {
      const wallet = await base44.asServiceRole.entities.Wallet.filter({
        user_email: user.email
      });

      const balance = wallet[0]?.balance || 0;

      await base44.functions.invoke('whatsappNotifications', {
        to: from,
        message: `💰 *Tu Saldo*\n\n$${balance.toFixed(2)} USD`
      });

      return new Response('OK', { status: 200 });
    }

    if (messageLower === 'historial' || messageLower === 'history') {
      const rides = await base44.asServiceRole.entities.Ride.filter({
        passenger_email: user.email,
        status: 'completed'
      });

      const recent = rides.slice(0, 5);

      if (recent.length === 0) {
        await base44.functions.invoke('whatsappNotifications', {
          to: from,
          message: '📝 No tienes viajes completados aún.'
        });
      } else {
        let historyMessage = '📝 *Últimos Viajes*\n\n';
        
        recent.forEach((ride, index) => {
          historyMessage += `${index + 1}. ${ride.pickup_location} → ${ride.dropoff_location}\n`;
          historyMessage += `   💰 $${ride.agreed_price} | ${new Date(ride.created_date).toLocaleDateString()}\n\n`;
        });

        await base44.functions.invoke('whatsappNotifications', {
          to: from,
          message: historyMessage
        });
      }

      return new Response('OK', { status: 200 });
    }

    // 4. Si no es un comando, procesar como solicitud de viaje o pregunta
    if (body.includes('Desde:') || body.includes('desde:')) {
      // Procesar solicitud de viaje
      await base44.functions.invoke('whatsappBooking', {
        user_email: user.email,
        phone: from,
        message: body
      });
    } else {
      // Responder con IA
      const aiResponse = await base44.functions.invoke('aiSupportChatbot', {
        message: body,
        conversation_history: []
      });

      await base44.functions.invoke('whatsappNotifications', {
        to: from,
        message: aiResponse.data?.response || 'Lo siento, no pude procesar tu mensaje. Envía "AYUDA" para ver los comandos disponibles.'
      });
    }

    return new Response('OK', { status: 200 });

  } catch (error) {
    console.error('WhatsApp webhook error:', error);
    return new Response('Error', { status: 500 });
  }
});