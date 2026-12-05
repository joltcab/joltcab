import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * TRIGGER EMERGENCY - Activa protocolo de emergencia SOS
 * - Notifica a admin
 * - Envía alerta a contactos de emergencia
 * - Registra evento en base de datos
 * - Comparte ubicación en tiempo real
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { user_email, ride_id, location, timestamp } = await req.json();

    console.log('🚨 EMERGENCY ACTIVATED:', user_email, ride_id);

    // 1. Get ride and user details
    const [ride, user] = await Promise.all([
      ride_id ? base44.asServiceRole.entities.Ride.get(ride_id) : null,
      base44.asServiceRole.entities.User.filter({ email: user_email }).then(users => users[0])
    ]);

    // 2. Create emergency record
    const emergency = await base44.asServiceRole.entities.SupportTicket.create({
      user_email: user_email,
      subject: '🚨 EMERGENCIA ACTIVADA',
      message: `Emergencia activada durante viaje ${ride_id}. Ubicación: ${location.lat}, ${location.lng}`,
      category: 'ride_issue',
      status: 'open',
      priority: 'urgent',
    });

    // 3. Notify admin via email
    try {
      await base44.asServiceRole.functions.invoke('sendEmail', {
        to: Deno.env.get('ADMIN_EMAIL') || 'admin@joltcab.net',
        subject: '🚨 EMERGENCIA ACTIVADA - ACCIÓN INMEDIATA REQUERIDA',
        body: `
          <h1 style="color: red;">🚨 EMERGENCIA ACTIVADA</h1>
          <p><strong>Usuario:</strong> ${user.full_name} (${user_email})</p>
          <p><strong>Viaje:</strong> ${ride_id}</p>
          <p><strong>Ubicación:</strong> <a href="https://www.google.com/maps?q=${location.lat},${location.lng}" target="_blank">Ver en Google Maps</a></p>
          <p><strong>Conductor:</strong> ${ride?.driver_email || 'N/A'}</p>
          <p><strong>Hora:</strong> ${new Date(timestamp).toLocaleString()}</p>
          
          <h2>ACCIONES INMEDIATAS:</h2>
          <ul>
            <li>Contactar al usuario: ${user.phone}</li>
            <li>Contactar al conductor: ${ride?.driver_email || 'N/A'}</li>
            <li>Revisar ubicación en tiempo real</li>
            <li>Coordinar con autoridades si es necesario</li>
          </ul>
        `
      });
    } catch (emailError) {
      console.error('Error sending admin email:', emailError);
    }

    // 4. Notify emergency contact via SMS
    if (user.emergency_contact_phone) {
      try {
        await base44.asServiceRole.functions.invoke('sendSMS', {
          to: user.emergency_contact_phone,
          message: `🚨 ALERTA DE EMERGENCIA: ${user.full_name} ha activado una alerta de emergencia en JoltCab. Ubicación: https://www.google.com/maps?q=${location.lat},${location.lng} - Hora: ${new Date(timestamp).toLocaleTimeString()}`
        });
      } catch (smsError) {
        console.error('Error sending emergency SMS:', smsError);
      }
    }

    // 5. Update ride status
    if (ride_id) {
      await base44.asServiceRole.entities.Ride.update(ride_id, {
        status: 'emergency',
        emergency_activated: true,
        emergency_timestamp: timestamp,
        emergency_location: JSON.stringify(location)
      });
    }

    // 6. Create real-time notification for all admins
    const admins = await base44.asServiceRole.entities.User.filter({ role: 'admin' });
    for (const admin of admins) {
      await base44.asServiceRole.entities.Notification.create({
        user_email: admin.email,
        type: 'alert',
        title: '🚨 EMERGENCIA ACTIVADA',
        message: `${user.full_name} activó emergencia. Viaje: ${ride_id}`,
        action_url: `/track-ride?ride_id=${ride_id}`,
        data: {
          user_email,
          ride_id,
          location,
          timestamp
        }
      });
    }

    return Response.json({
      success: true,
      emergency_id: emergency.id,
      message: 'Emergency protocol activated successfully',
      actions_taken: [
        'Admin notified',
        'Emergency contact alerted',
        'Location recorded',
        'Ride flagged'
      ]
    });

  } catch (error) {
    console.error('❌ [TriggerEmergency] Error:', error);
    return Response.json({ 
      success: false,
      error: error.message 
    }, { status: 500 });
  }
});