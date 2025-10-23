import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * AI SUPPORT CHATBOT - Chatbot inteligente de soporte
 * Responde preguntas sobre:
 * - Cómo usar la app
 * - Estado de viajes
 * - Pagos y facturación
 * - Problemas comunes
 * - Escalamiento a soporte humano
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { message, conversation_history = [] } = await req.json();

    if (!message) {
      return Response.json({ error: 'Message required' }, { status: 400 });
    }

    // 1. Obtener contexto del usuario
    const userRides = await base44.entities.Ride.filter({
      passenger_email: user.email
    });

    const activeRides = userRides.filter(r => 
      r.status === 'requested' || r.status === 'accepted' || r.status === 'in_progress'
    );

    const wallet = await base44.entities.Wallet.filter({
      user_email: user.email
    });

    const supportTickets = await base44.entities.SupportTicket.filter({
      user_email: user.email
    });

    // 2. Preparar contexto para IA
    const systemPrompt = `You are JoltBot, a helpful AI assistant for JoltCab ride-hailing platform.

USER CONTEXT:
- Name: ${user.full_name}
- Role: ${user.role}
- Total rides: ${userRides.length}
- Active rides: ${activeRides.length}
- Wallet balance: $${wallet[0]?.balance || 0}
- Open support tickets: ${supportTickets.filter(t => t.status === 'open').length}

YOUR CAPABILITIES:
1. Answer questions about how to use the app
2. Provide status updates on rides
3. Explain payment and billing
4. Troubleshoot common issues
5. Escalate to human support when needed

IMPORTANT RULES:
- Be friendly, concise, and helpful
- If user has an active ride, mention it
- If issue requires human support, create a ticket
- Provide actionable steps
- Use emojis sparingly (1-2 per message)
- Keep responses under 150 words unless explaining complex topics

ESCALATION TRIGGERS:
- Payment disputes
- Safety concerns
- Account issues
- Refund requests
- Driver complaints

If any escalation trigger is detected, respond with:
{
  "message": "Your helpful response",
  "escalate": true,
  "escalation_reason": "brief reason",
  "suggested_category": "category name"
}

Otherwise respond with:
{
  "message": "Your helpful response",
  "escalate": false
}`;

    // 3. Construir historial de conversación
    const messages = [
      { role: "system", content: systemPrompt },
      ...conversation_history.map(msg => ({
        role: msg.sender === 'user' ? 'user' : 'assistant',
        content: msg.content
      })),
      { role: "user", content: message }
    ];

    // 4. Llamar a IA
    const aiResponse = await base44.integrations.Core.InvokeLLM({
      prompt: JSON.stringify(messages),
      response_json_schema: {
        type: "object",
        properties: {
          message: { type: "string" },
          escalate: { type: "boolean" },
          escalation_reason: { type: "string" },
          suggested_category: { type: "string" }
        }
      }
    });

    // 5. Guardar mensaje en historial
    await base44.entities.ChatMessage.create({
      user_email: user.email,
      role: user.role,
      content: message,
      sender: 'user'
    });

    await base44.entities.ChatMessage.create({
      user_email: user.email,
      role: user.role,
      content: aiResponse.message,
      sender: 'assistant'
    });

    // 6. Si necesita escalamiento, crear ticket
    let ticket = null;
    if (aiResponse.escalate) {
      const newTicket = await base44.entities.SupportTicket.create({
        user_email: user.email,
        subject: aiResponse.escalation_reason || 'Support needed',
        message: `User message: ${message}\n\nAI Response: ${aiResponse.message}`,
        category: aiResponse.suggested_category || 'general',
        status: 'open',
        priority: 'medium'
      });

      ticket = newTicket;

      // Notificar al usuario
      await base44.functions.invoke('sendNotification', {
        user_email: user.email,
        type: 'info',
        title: 'Support Ticket Created',
        message: 'Our team will review your request shortly',
        data: { ticket_id: newTicket.id }
      });
    }

    return Response.json({
      success: true,
      response: aiResponse.message,
      escalated: aiResponse.escalate,
      ticket: ticket ? {
        id: ticket.id,
        status: ticket.status,
        category: ticket.category
      } : null,
      user_context: {
        active_rides: activeRides.length,
        wallet_balance: wallet[0]?.balance || 0
      }
    });

  } catch (error) {
    console.error('AI support chatbot error:', error);
    
    // Fallback response
    return Response.json({
      success: true,
      response: "I'm having trouble connecting right now. Please try again in a moment, or contact support at +1 470 748 4747.",
      escalated: false,
      fallback: true
    });
  }
});