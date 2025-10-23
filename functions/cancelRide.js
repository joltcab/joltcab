import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * CANCEL RIDE - Cancelar viaje con lógica de fees y reembolsos
 * Reglas:
 * - Pasajero cancela antes de 5 min: Sin cargo
 * - Pasajero cancela después de 5 min: Cargo de cancelación
 * - Conductor cancela: Sin cargo al pasajero
 * - Sistema cancela por no encontrar conductor: Sin cargo
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { 
      ride_id,
      reason,
      reason_text = null
    } = await req.json();

    if (!ride_id || !reason) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // 1. Obtener viaje
    const rides = await base44.entities.Ride.filter({ id: ride_id });
    
    if (!rides[0]) {
      return Response.json({ error: 'Ride not found' }, { status: 404 });
    }

    const ride = rides[0];

    // 2. Verificar permisos
    const isPassenger = ride.passenger_email === user.email;
    const isDriver = ride.driver_email === user.email;
    const isAdmin = user.role === 'admin';

    if (!isPassenger && !isDriver && !isAdmin) {
      return Response.json({ error: 'Not authorized to cancel this ride' }, { status: 403 });
    }

    // 3. Verificar que el viaje puede ser cancelado
    if (ride.status === 'completed') {
      return Response.json({ error: 'Cannot cancel completed ride' }, { status: 400 });
    }

    if (ride.status === 'cancelled') {
      return Response.json({ error: 'Ride already cancelled' }, { status: 400 });
    }

    // 4. Determinar quién cancela
    let cancelledBy = 'passenger';
    if (isDriver) cancelledBy = 'driver';
    if (isAdmin && !isPassenger && !isDriver) cancelledBy = 'admin';

    // 5. Calcular tiempo desde la solicitud
    const requestTime = new Date(ride.created_date);
    const now = new Date();
    const minutesSinceRequest = (now - requestTime) / 1000 / 60;

    // 6. Calcular distancia del conductor si aplica
    let driverDistanceKm = null;
    if (ride.driver_email && ride.driver_current_lat && ride.pickup_lat) {
      const R = 6371;
      const dLat = (ride.pickup_lat - ride.driver_current_lat) * Math.PI / 180;
      const dLng = (ride.pickup_lng - ride.driver_current_lng) * Math.PI / 180;
      const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                Math.cos(ride.driver_current_lat * Math.PI / 180) * Math.cos(ride.pickup_lat * Math.PI / 180) *
                Math.sin(dLng/2) * Math.sin(dLng/2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
      driverDistanceKm = R * c;
    }

    // 7. Determinar fee de cancelación
    let cancellationFee = 0;
    let refundAmount = 0;

    if (cancelledBy === 'passenger') {
      // Obtener configuración de precios para el fee
      if (ride.service_type_id) {
        const priceConfigs = await base44.entities.PriceConfiguration.filter({
          service_type_id: ride.service_type_id
        });

        if (priceConfigs[0]) {
          const config = priceConfigs[0];
          
          // Reglas de cancelación:
          // - Antes de 5 min: Sin cargo
          // - Entre 5-15 min: Fee parcial (50%)
          // - Después de 15 min o si conductor ya llegó: Fee completo
          
          if (minutesSinceRequest > 5) {
            cancellationFee = config.cancellation_fee || 5;
            
            // Si el conductor ya está cerca (menos de 1km), fee completo
            if (driverDistanceKm && driverDistanceKm < 1) {
              cancellationFee = config.cancellation_fee || 5;
            } else if (minutesSinceRequest < 15) {
              cancellationFee = (config.cancellation_fee || 5) * 0.5;
            }
          }
        }
      }
    } else if (cancelledBy === 'driver' || cancelledBy === 'system') {
      // Si cancela el conductor, reembolsar cualquier cargo previo
      refundAmount = ride.passenger_offer || 0;
    }

    // 8. Procesar pago/reembolso
    if (cancellationFee > 0) {
      // Cobrar del wallet o tarjeta
      await base44.functions.invoke('processPayment', {
        ride_id,
        amount: cancellationFee,
        payment_method: 'auto',
        description: `Cancellation fee for ride ${ride_id}`
      });

      // Dar la mitad del fee al conductor (si aplica)
      if (ride.driver_email) {
        await base44.functions.invoke('walletTransfer', {
          to_email: ride.driver_email,
          amount: cancellationFee * 0.5,
          description: `Cancellation compensation for ride ${ride_id}`,
          ride_id
        });
      }
    }

    if (refundAmount > 0) {
      // Reembolsar al pasajero
      await base44.functions.invoke('walletTransfer', {
        to_email: ride.passenger_email,
        amount: refundAmount,
        description: `Refund for cancelled ride ${ride_id}`,
        ride_id,
        transfer_type: 'refund'
      });
    }

    // 9. Crear registro de cancelación
    const cancellation = await base44.entities.RideCancellation.create({
      ride_id,
      cancelled_by: cancelledBy,
      cancelled_by_email: user.email,
      reason,
      reason_text,
      cancellation_fee: cancellationFee,
      refund_amount: refundAmount,
      ride_status_at_cancellation: ride.status,
      time_since_request_minutes: Math.round(minutesSinceRequest),
      driver_distance_at_cancellation_km: driverDistanceKm
    });

    // 10. Actualizar estado del viaje
    await base44.entities.Ride.update(ride_id, {
      status: 'cancelled'
    });

    // 11. Liberar al conductor si estaba asignado
    if (ride.driver_email) {
      const drivers = await base44.entities.DriverProfile.filter({
        user_email: ride.driver_email
      });

      if (drivers[0]) {
        await base44.entities.DriverProfile.update(drivers[0].id, {
          is_online: true // Ponerlo disponible de nuevo
        });
      }
    }

    // 12. Notificar a las partes
    await base44.functions.invoke('sendNotification', {
      user_email: ride.passenger_email,
      type: 'ride_cancelled',
      title: '❌ Ride Cancelled',
      message: cancelledBy === 'passenger' 
        ? `You cancelled your ride.${cancellationFee > 0 ? ` Cancellation fee: $${cancellationFee.toFixed(2)}` : ''}`
        : `Your ride was cancelled by the ${cancelledBy}.${refundAmount > 0 ? ` Refund: $${refundAmount.toFixed(2)}` : ''}`,
      data: { ride_id, cancellation_id: cancellation.id }
    });

    if (ride.driver_email && cancelledBy !== 'driver') {
      await base44.functions.invoke('sendNotification', {
        user_email: ride.driver_email,
        type: 'ride_cancelled',
        title: '❌ Ride Cancelled',
        message: `Ride was cancelled by the ${cancelledBy}.`,
        data: { ride_id, cancellation_id: cancellation.id }
      });
    }

    return Response.json({
      success: true,
      cancellation: {
        ride_id,
        cancelled_by: cancelledBy,
        reason,
        cancellation_fee: cancellationFee,
        refund_amount: refundAmount,
        time_since_request_minutes: Math.round(minutesSinceRequest)
      },
      ride_status: 'cancelled'
    });

  } catch (error) {
    console.error('Cancel ride error:', error);
    return Response.json({ 
      error: error.message || 'Failed to cancel ride' 
    }, { status: 500 });
  }
});