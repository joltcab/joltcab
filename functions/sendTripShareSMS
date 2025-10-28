import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * SEND TRIP SHARE SMS - Envía enlace de seguimiento por SMS
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { phone, tracking_url, passenger_name, driver_name } = await req.json();

    const message = `🚖 ${passenger_name} está compartiendo su viaje de JoltCab contigo.

Sigue su viaje en tiempo real aquí:
${tracking_url}

Conductor: ${driver_name}

JoltCab - Tu seguridad es nuestra prioridad`;

    await base44.asServiceRole.functions.invoke('sendSMS', {
      to: phone,
      message: message
    });

    return Response.json({ success: true });

  } catch (error) {
    console.error('❌ [SendTripShareSMS] Error:', error);
    return Response.json({ 
      success: false,
      error: error.message 
    }, { status: 500 });
  }
});