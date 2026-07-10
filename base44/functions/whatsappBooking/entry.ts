import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * WHATSAPP BOOKING - Procesa reservas de viajes por WhatsApp
 * Extrae:
 * - Dirección de recogida
 * - Dirección de destino
 * - Precio ofrecido (opcional)
 * - Hora programada (opcional)
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    const { user_email, phone, message } = await req.json();

    // 1. Usar IA para extraer información de la solicitud
    const extractPrompt = `Extract booking information from this WhatsApp message:

"${message}"

Extract:
- Pickup location
- Dropoff location  
- Offered price (if mentioned)
- Scheduled time (if mentioned)

Respond with JSON:
{
  "pickup": "extracted pickup location",
  "dropoff": "extracted dropoff location",
  "price": 25.50 or null,
  "scheduled_time": "ISO 8601 datetime" or null,
  "confidence": 0.95
}

If information is unclear or missing, set confidence lower.`;

    const extraction = await base44.integrations.Core.InvokeLLM({
      prompt: extractPrompt,
      response_json_schema: {
        type: "object",
        properties: {
          pickup: { type: "string" },
          dropoff: { type: "string" },
          price: { type: "number" },
          scheduled_time: { type: "string" },
          confidence: { type: "number" }
        }
      }
    });

    // 2. Validar confianza
    if (extraction.confidence < 0.7) {
      await base44.functions.invoke('whatsappNotifications', {
        to: phone,
        message: `❌ No pude entender tu solicitud. Por favor usa este formato:

📍 *Desde:* [dirección de recogida]
📍 *Hasta:* [dirección de destino]
💰 *Mi oferta:* [precio] (opcional)

Ejemplo:
Desde: Aeropuerto Atlanta
Hasta: Lenox Square Mall
Mi oferta: $25`
      });

      return Response.json({ success: false, error: 'Low confidence extraction' });
    }

    // 3. Geocodificar direcciones usando Google Maps
    // (En producción, usar Google Maps Geocoding API)
    // Por ahora, crear el viaje con las direcciones como texto
    
    // 4. Crear el viaje
    const ride = await base44.asServiceRole.entities.Ride.create({
      passenger_email: user_email,
      pickup_location: extraction.pickup,
      dropoff_location: extraction.dropoff,
      pickup_lat: 0, // TODO: Geocode
      pickup_lng: 0,
      dropoff_lat: 0,
      dropoff_lng: 0,
      passenger_offer: extraction.price || null,
      status: 'requested',
      scheduled_date: extraction.scheduled_time ? new Date(extraction.scheduled_time).toISOString().split('T')[0] : null,
      scheduled_time: extraction.scheduled_time ? new Date(extraction.scheduled_time).toISOString().split('T')[1] : null
    });

    // 5. Intentar asignar conductor automáticamente
    // (solo si no es programado)
    if (!extraction.scheduled_time) {
      try {
        await base44.functions.invoke('assignDriver', {
          ride_id: ride.id
        });
      } catch (assignError) {
        console.log('Could not auto-assign driver:', assignError.message);
      }
    }

    // 6. Enviar confirmación por WhatsApp
    const confirmationMessage = `✅ *Viaje Solicitado*

📍 Desde: ${extraction.pickup}
📍 Hasta: ${extraction.dropoff}
${extraction.price ? `💰 Tu oferta: $${extraction.price}` : '💰 Precio: A negociar'}
${extraction.scheduled_time ? `🕐 Hora: ${new Date(extraction.scheduled_time).toLocaleString()}` : '🕐 Ahora'}

⏳ Buscando conductor disponible...

ID del viaje: ${ride.id}`;

    await base44.functions.invoke('whatsappNotifications', {
      to: phone,
      message: confirmationMessage
    });

    return Response.json({
      success: true,
      ride: {
        id: ride.id,
        pickup: extraction.pickup,
        dropoff: extraction.dropoff,
        price: extraction.price,
        status: 'requested'
      }
    });

  } catch (error) {
    console.error('WhatsApp booking error:', error);
    return Response.json({ 
      error: error.message || 'Failed to process booking' 
    }, { status: 500 });
  }
});