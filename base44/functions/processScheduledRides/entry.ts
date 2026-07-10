import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * PROCESS SCHEDULED RIDES - Cron job que procesa viajes programados
 * Se ejecuta cada minuto y:
 * - Asigna conductores 30 min antes del viaje
 * - Envía recordatorios 1 hora antes
 * - Activa el viaje a la hora programada
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    // Este endpoint debe ser llamado por un cron job o webhook
    // Verificar secret para seguridad
    const cronSecret = req.headers.get('X-Cron-Secret');
    if (cronSecret !== Deno.env.get('CRON_SECRET')) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const now = new Date();
    const processed = {
      reminders_sent: 0,
      drivers_assigned: 0,
      rides_activated: 0,
      rides_cancelled: 0
    };

    // 1. Obtener viajes programados pendientes
    const scheduledRides = await base44.asServiceRole.entities.ScheduledRide.filter({
      status: 'pending'
    });

    for (const scheduled of scheduledRides) {
      const scheduledTime = new Date(scheduled.scheduled_datetime);
      const minutesUntilRide = (scheduledTime - now) / 1000 / 60;

      try {
        // A) Enviar recordatorio 1 hora antes
        if (minutesUntilRide <= 60 && minutesUntilRide > 55 && !scheduled.reminder_sent_passenger) {
          await base44.asServiceRole.functions.invoke('sendNotification', {
            user_email: scheduled.passenger_email,
            type: 'info',
            title: '🕐 Ride Reminder',
            message: `Your scheduled ride is in 1 hour at ${scheduledTime.toLocaleTimeString()}`,
            action_url: `/pages/TrackRide?ride_id=${scheduled.ride_id}`,
            data: { ride_id: scheduled.ride_id }
          });

          await base44.asServiceRole.entities.ScheduledRide.update(scheduled.id, {
            reminder_sent_passenger: true
          });

          processed.reminders_sent++;
        }

        // B) Asignar conductor 30 minutos antes
        if (minutesUntilRide <= scheduled.auto_assign_window_minutes && 
            minutesUntilRide > 25 && 
            !scheduled.driver_assigned) {
          
          try {
            const assignResult = await base44.asServiceRole.functions.invoke('assignDriver', {
              ride_id: scheduled.ride_id,
              prefer_closest: true
            });

            if (assignResult.data?.success) {
              await base44.asServiceRole.entities.ScheduledRide.update(scheduled.id, {
                driver_assigned: true,
                driver_email: assignResult.data.assigned_driver.email,
                assignment_time: new Date().toISOString(),
                status: 'driver_assigned'
              });

              // Notificar al conductor
              await base44.asServiceRole.functions.invoke('sendNotification', {
                user_email: assignResult.data.assigned_driver.email,
                type: 'ride_request',
                title: '🚗 Scheduled Ride Assigned',
                message: `You have a scheduled ride at ${scheduledTime.toLocaleTimeString()}`,
                action_url: `/pages/DriverDashboard?ride_id=${scheduled.ride_id}`,
                data: { ride_id: scheduled.ride_id, scheduled: true }
              });

              // Recordatorio al conductor 15 min antes
              if (minutesUntilRide <= 15 && !scheduled.reminder_sent_driver) {
                await base44.asServiceRole.functions.invoke('sendNotification', {
                  user_email: assignResult.data.assigned_driver.email,
                  type: 'alert',
                  title: '⏰ Ride Starting Soon',
                  message: `Your scheduled ride starts in ${Math.round(minutesUntilRide)} minutes`,
                  action_url: `/pages/DriverDashboard?ride_id=${scheduled.ride_id}`,
                  data: { ride_id: scheduled.ride_id }
                });

                await base44.asServiceRole.entities.ScheduledRide.update(scheduled.id, {
                  reminder_sent_driver: true
                });
              }

              processed.drivers_assigned++;
            }
          } catch (assignError) {
            console.error('Failed to assign driver for scheduled ride:', assignError);
            
            // Si no se encuentra conductor, notificar al pasajero
            if (minutesUntilRide <= 20) {
              await base44.asServiceRole.functions.invoke('sendNotification', {
                user_email: scheduled.passenger_email,
                type: 'alert',
                title: '⚠️ Driver Not Found',
                message: 'We are still looking for a driver for your scheduled ride',
                data: { ride_id: scheduled.ride_id }
              });
            }
          }
        }

        // C) Activar viaje a la hora programada (con margen de 2 min)
        if (minutesUntilRide <= 2 && minutesUntilRide >= -5) {
          if (scheduled.driver_assigned) {
            // Cambiar estado del viaje a "accepted" para que el conductor pueda iniciar
            await base44.asServiceRole.entities.Ride.update(scheduled.ride_id, {
              status: 'accepted'
            });

            await base44.asServiceRole.entities.ScheduledRide.update(scheduled.id, {
              status: 'active'
            });

            await base44.asServiceRole.functions.invoke('sendNotification', {
              user_email: scheduled.driver_email,
              type: 'ride_started',
              title: '🚗 Time to Start Ride',
              message: 'Your scheduled ride is ready to start',
              action_url: `/pages/DriverDashboard?ride_id=${scheduled.ride_id}`,
              data: { ride_id: scheduled.ride_id }
            });

            processed.rides_activated++;
          } else {
            // Cancelar si no se encontró conductor
            await base44.asServiceRole.functions.invoke('cancelRide', {
              ride_id: scheduled.ride_id,
              reason: 'no_driver_found'
            });

            await base44.asServiceRole.entities.ScheduledRide.update(scheduled.id, {
              status: 'cancelled'
            });

            processed.rides_cancelled++;
          }
        }

        // D) Cancelar si pasaron más de 30 min y no se asignó conductor
        if (minutesUntilRide < -30 && !scheduled.driver_assigned) {
          await base44.asServiceRole.functions.invoke('cancelRide', {
            ride_id: scheduled.ride_id,
            reason: 'no_driver_found'
          });

          await base44.asServiceRole.entities.ScheduledRide.update(scheduled.id, {
            status: 'cancelled'
          });

          processed.rides_cancelled++;
        }

      } catch (error) {
        console.error(`Error processing scheduled ride ${scheduled.id}:`, error);
      }
    }

    return Response.json({
      success: true,
      processed_at: now.toISOString(),
      total_scheduled_rides: scheduledRides.length,
      summary: processed
    });

  } catch (error) {
    console.error('Process scheduled rides error:', error);
    return Response.json({ 
      error: error.message || 'Failed to process scheduled rides' 
    }, { status: 500 });
  }
});