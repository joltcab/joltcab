import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * REALTIME CHAT - Chat en vivo conductor-pasajero
 * Permite comunicación durante el viaje activo
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { ride_id, message, action = 'send' } = await req.json();

    if (!ride_id) {
      return Response.json({ error: 'Ride ID required' }, { status: 400 });
    }

    // 1. Verificar que el viaje existe y el usuario es parte de él
    const rides = await base44.entities.Ride.filter({ id: ride_id });
    
    if (!rides[0]) {
      return Response.json({ error: 'Ride not found' }, { status: 404 });
    }

    const ride = rides[0];

    const isPassenger = ride.passenger_email === user.email;
    const isDriver = ride.driver_email === user.email;

    if (!isPassenger && !isDriver) {
      return Response.json({ error: 'Not part of this ride' }, { status: 403 });
    }

    if (action === 'send') {
      // 2. Guardar mensaje
      const chatMessage = await base44.entities.ChatMessage.create({
        user_email: user.email,
        role: user.role,
        content: message,
        sender: 'user',
        ride_id: ride_id
      });

      // 3. Notificar al otro usuario
      const recipientEmail = isPassenger ? ride.driver_email : ride.passenger_email;

      await base44.functions.invoke('sendNotification', {
        user_email: recipientEmail,
        type: 'message',
        title: `💬 New Message`,
        message: message.substring(0, 100),
        action_url: `/pages/RideChat?ride_id=${ride_id}`,
        data: { ride_id, message_id: chatMessage.id }
      });

      return Response.json({
        success: true,
        message: chatMessage,
        sent_to: recipientEmail
      });

    } else if (action === 'get_messages') {
      // Obtener mensajes del chat
      const messages = await base44.entities.ChatMessage.filter({
        ride_id: ride_id
      });

      return Response.json({
        success: true,
        messages: messages.sort((a, b) => 
          new Date(a.created_date) - new Date(b.created_date)
        )
      });
    }

  } catch (error) {
    console.error('Realtime chat error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});