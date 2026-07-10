import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * NOTIFY EMERGENCY CONTACT - Notifica contacto de emergencia vía SMS
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { contact_phone, contact_name, user_name, location, ride } = await req.json();

    const message = `🚨 ALERTA DE EMERGENCIA JoltCab

${user_name} ha activado una alerta de emergencia.

📍 Ubicación actual:
https://www.google.com/maps?q=${location.lat},${location.lng}

🚖 Información del viaje:
Conductor: ${ride?.driver_email || 'No asignado'}
Desde: ${ride?.pickup_location || 'N/A'}
Hasta: ${ride?.dropoff_location || 'N/A'}

⏰ ${new Date().toLocaleString()}

Si no puede contactar a ${user_name}, llame al 911.`;

    // Send SMS
    await base44.asServiceRole.functions.invoke('sendSMS', {
      to: contact_phone,
      message: message
    });

    return Response.json({ success: true });

  } catch (error) {
    console.error('❌ [NotifyEmergencyContact] Error:', error);
    return Response.json({ 
      success: false,
      error: error.message 
    }, { status: 500 });
  }
});