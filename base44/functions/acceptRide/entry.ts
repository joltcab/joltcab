import { createClientFromRequest } from 'npm:@base44/sdk@0.8.38';
import { getDriverAccess } from '../../shared/driverAccess.ts';

/**
 * ACCEPT RIDE - Un conductor acepta un viaje.
 *
 * Validaciones obligatorias:
 * 1. Token de verificación facial válido y no expirado (emitido al activarse, válido 8h)
 * 2. El conductor autenticado debe ser el mismo que recibió el token
 * 3. El vehículo debe coincidir con el registrado en el perfil del conductor
 * 4. El viaje debe estar en estado "requested"
 * 5. El conductor debe pertenecer al mismo tenant que el viaje (aislamiento entre compañías)
 *
 * La verificación facial se hace al activarse, no en cada viaje.
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { ride_id, face_verification_token, vehicle_plate } = await req.json();

    if (!ride_id || !face_verification_token) {
      return Response.json({
        error: 'Se requiere ride_id y face_verification_token'
      }, { status: 400 });
    }

    console.log('🚗 [AcceptRide] Driver accepting ride:', user.email, 'ride:', ride_id);

    // ========================================
    // 1. Obtener el perfil del conductor y validar el token facial
    // ========================================
    const drivers = await base44.asServiceRole.entities.DriverProfile.filter({
      user_email: user.email
    });

    if (!drivers[0]) {
      return Response.json({
        error: 'No tienes un perfil de conductor.'
      }, { status: 404 });
    }

    const driver = drivers[0];

    // Validar token facial (emitido al activarse, válido 8 horas)
    if (!driver.face_verification_token || driver.face_verification_token !== face_verification_token) {
      return Response.json({
        error: 'Token de verificación facial inválido. Debes verificar tu identidad al activarte.',
        requires_facial_verification: true
      }, { status: 403 });
    }

    // Validar que el token no haya expirado
    if (!driver.face_verification_expires) {
      return Response.json({
        error: 'Tu verificación facial ha expirado. Verifica nuevamente.',
        requires_facial_verification: true
      }, { status: 403 });
    }

    const expiresAt = new Date(driver.face_verification_expires);
    if (expiresAt < new Date()) {
      return Response.json({
        error: 'Tu verificación facial ha expirado. Debes verificar tu identidad nuevamente al activarte.',
        requires_facial_verification: true,
        expired_at: driver.face_verification_expires
      }, { status: 403 });
    }

    // Si se marcó verificación de dispositivo requerida, bloquear
    if (driver.device_verification_required) {
      return Response.json({
        error: 'Se detectó un cambio de dispositivo. Debes verificar tu identidad nuevamente para continuar.',
        requires_facial_verification: true,
        device_verification_required: true
      }, { status: 403 });
    }

    // El conductor debe estar activo y verificado
    if (driver.registration_status !== 'active' || !driver.identity_verified) {
      return Response.json({
        error: 'Tu cuenta de conductor no está completamente verificada y activa.'
      }, { status: 403 });
    }

    // ========================================
    // 2. Obtener el viaje y validarlo
    // ========================================
    const rides = await base44.asServiceRole.entities.Ride.filter({ id: ride_id });
    if (!rides[0]) {
      return Response.json({ error: 'Viaje no encontrado' }, { status: 404 });
    }

    const ride = rides[0];

    if (ride.status !== 'requested') {
      return Response.json({
        error: `Este viaje no está disponible. Estado actual: ${ride.status}`,
        current_status: ride.status
      }, { status: 400 });
    }

    // ========================================
    // 3. Validar aislamiento entre compañías (tenant_id)
    // ========================================
    if (ride.tenant_id && driver.tenant_id && ride.tenant_id !== driver.tenant_id) {
      return Response.json({
        error: 'No puedes aceptar viajes de otra compañía. Este viaje pertenece a un tenant diferente.',
        cross_tenant_attempt: true
      }, { status: 403 });
    }

    // ========================================
    // 4. Validar que el vehículo coincida con el perfil registrado
    // ========================================
    const registeredPlate = (driver.vehicle_plate || '').toUpperCase().replace(/\s/g, '');
    const providedPlate = (vehicle_plate || driver.vehicle_plate || '').toUpperCase().replace(/\s/g, '');

    if (!registeredPlate || registeredPlate !== providedPlate) {
      return Response.json({
        error: 'El vehículo no coincide con el registrado en tu perfil. No puedes usar un vehículo diferente.',
        registered_vehicle: `${driver.vehicle_make} ${driver.vehicle_model} (${driver.vehicle_plate})`,
        vehicle_mismatch: true
      }, { status: 403 });
    }

    // ========================================
    // 4.5. Regla de ACCESO: suscripción activa o pase del día con créditos
    // ========================================
    const access = await getDriverAccess(base44, user.email);
    if (!access.hasAccess) {
      return Response.json({
        error: 'Necesitas un acceso activo para aceptar viajes: suscríbete o recarga un paquete del día.',
        requires_access: true
      }, { status: 403 });
    }

    let consumedPassId = null;
    if (access.mode === 'day_pass' && access.day_pass) {
      const passId = access.day_pass.id;
      // Decremento atómico: incremento incondicional y lectura; si queda negativo, reverso.
      await base44.asServiceRole.entities.DriverDayPass.updateMany(
        { id: passId },
        { $inc: { credits_remaining: -1, credits_used: 1 } }
      );
      const after = await base44.asServiceRole.entities.DriverDayPass.get(passId).catch(() => null);
      if (!after || (after.credits_remaining ?? 0) < 0) {
        await base44.asServiceRole.entities.DriverDayPass.updateMany(
          { id: passId },
          { $inc: { credits_remaining: 1, credits_used: -1 } }
        ).catch(() => {});
        return Response.json({
          error: 'No te quedan carreras en tu paquete de hoy. Recarga para continuar.',
          requires_access: true
        }, { status: 403 });
      }
      if ((after.credits_remaining ?? 0) === 0) {
        await base44.asServiceRole.entities.DriverDayPass.update(passId, { status: 'exhausted' }).catch(() => {});
      }
      consumedPassId = passId;
    }

    // ========================================
    // 5. Aceptar el viaje
    // ========================================
    try {
      await base44.asServiceRole.entities.Ride.update(ride_id, {
        driver_email: user.email,
        vehicle_plate: driver.vehicle_plate,
        driver_verified_at: driver.last_face_verification,
        status: 'accepted'
      });
    } catch (e) {
      if (consumedPassId) {
        await base44.asServiceRole.entities.DriverDayPass.updateMany(
          { id: consumedPassId },
          { $inc: { credits_remaining: 1, credits_used: -1 } }
        ).catch(() => {});
      }
      throw e;
    }

    // El token NO se invalida: el conductor ya se verificó al activarse y
    // puede seguir aceptando viajes mientras esté en línea.

    // ========================================
    // 6. Notificar al pasajero
    // ========================================
    try {
      await base44.asServiceRole.functions.invoke('sendNotification', {
        user_email: ride.passenger_email,
        type: 'ride_accepted',
        title: '✅ ¡Conductor en camino!',
        message: `Tu conductor ha sido verificado facialmente y está en camino.`,
        action_url: `/TrackRide?ride_id=${ride_id}`,
        data: {
          ride_id,
          driver_email: user.email,
          vehicle_plate: driver.vehicle_plate,
          vehicle_info: `${driver.vehicle_make} ${driver.vehicle_model} ${driver.vehicle_color || ''}`
        }
      });
    } catch (e) {
      console.error('⚠️ [AcceptRide] Notification error:', e);
    }

    console.log('✅ [AcceptRide] Ride accepted by verified driver:', user.email);

    return Response.json({
      success: true,
      message: 'Viaje aceptado correctamente.',
      ride_id: ride_id,
      status: 'accepted',
      driver_email: user.email,
      vehicle_plate: driver.vehicle_plate,
      verified_at: driver.last_face_verification
    });

  } catch (error) {
    console.error('❌ [AcceptRide] Error:', error);
    return Response.json({
      error: error.message || 'Failed to accept ride'
    }, { status: 500 });
  }
});