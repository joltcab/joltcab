import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * CRON: SCHEDULED RIDES PROCESSOR
 * Runs every 5 minutes to:
 * - Send reminders 1 hour before pickup
 * - Auto-assign drivers 30 minutes before
 * - Activate rides at scheduled time
 * - Cancel if no driver found
 * 
 * Setup: Configure cron job to call this endpoint every 5 minutes
 * URL: https://your-app.base44.com/functions/cronScheduledRides
 * Add X-Cron-Secret header for security
 */

const CRON_SECRET = Deno.env.get("CRON_SECRET") || "change-this-secret";

Deno.serve(async (req) => {
  try {
    // Verify cron secret
    const cronSecret = req.headers.get('X-Cron-Secret');
    if (cronSecret !== CRON_SECRET) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const base44 = createClientFromRequest(req);
    const now = new Date();
    const processed = {
      reminders_sent: 0,
      drivers_assigned: 0,
      rides_activated: 0,
      rides_cancelled: 0,
      errors: []
    };

    // Get all pending scheduled rides
    const scheduledRides = await base44.asServiceRole.entities.ScheduledRide.filter({
      status: 'pending'
    });

    console.log(`Processing ${scheduledRides.length} scheduled rides at ${now.toISOString()}`);

    for (const scheduled of scheduledRides) {
      try {
        const scheduledTime = new Date(scheduled.scheduled_datetime);
        const minutesUntilRide = (scheduledTime - now) / 1000 / 60;

        // A) Send passenger reminder 1 hour before
        if (minutesUntilRide <= 60 && minutesUntilRide > 55 && !scheduled.reminder_sent_passenger) {
          await base44.asServiceRole.functions.invoke('sendNotification', {
            user_email: scheduled.passenger_email,
            type: 'info',
            title: '🕐 Ride Reminder',
            message: `Your scheduled ride is in 1 hour at ${scheduledTime.toLocaleTimeString()}`,
            action_url: `/pages/TrackRide?ride_id=${scheduled.ride_id}`,
            data: { ride_id: scheduled.ride_id },
            channels: ['push', 'email']
          });

          await base44.asServiceRole.entities.ScheduledRide.update(scheduled.id, {
            reminder_sent_passenger: true
          });

          processed.reminders_sent++;
        }

        // B) Auto-assign driver 30 minutes before
        if (minutesUntilRide <= (scheduled.auto_assign_window_minutes || 30) && 
            minutesUntilRide > 25 && 
            !scheduled.driver_assigned) {
          
          try {
            const { data: assignResult } = await base44.asServiceRole.functions.invoke('assignDriver', {
              ride_id: scheduled.ride_id,
              prefer_closest: true,
              scheduled: true
            });

            if (assignResult?.success && assignResult.assigned_driver) {
              await base44.asServiceRole.entities.ScheduledRide.update(scheduled.id, {
                driver_assigned: true,
                driver_email: assignResult.assigned_driver.email,
                assignment_time: now.toISOString(),
                status: 'driver_assigned'
              });

              // Update ride with driver
              await base44.asServiceRole.entities.Ride.update(scheduled.ride_id, {
                driver_email: assignResult.assigned_driver.email,
                status: 'accepted'
              });

              // Notify driver
              await base44.asServiceRole.functions.invoke('sendNotification', {
                user_email: assignResult.assigned_driver.email,
                type: 'ride_request',
                title: '🚗 Scheduled Ride Assigned',
                message: `You have a scheduled ride at ${scheduledTime.toLocaleTimeString()}`,
                action_url: `/pages/DriverDashboard?ride_id=${scheduled.ride_id}`,
                data: { ride_id: scheduled.ride_id, scheduled: true },
                channels: ['push', 'sms']
              });

              processed.drivers_assigned++;
            } else {
              console.warn(`No driver found for scheduled ride ${scheduled.ride_id}`);
            }
          } catch (assignError) {
            console.error('Error assigning driver:', assignError);
            processed.errors.push({
              ride_id: scheduled.ride_id,
              error: 'Failed to assign driver',
              details: assignError.message
            });
          }
        }

        // C) Send driver reminder 15 minutes before
        if (minutesUntilRide <= 15 && 
            minutesUntilRide > 10 && 
            scheduled.driver_assigned &&
            !scheduled.reminder_sent_driver) {
          
          await base44.asServiceRole.functions.invoke('sendNotification', {
            user_email: scheduled.driver_email,
            type: 'alert',
            title: '⏰ Ride Starting Soon',
            message: `Your scheduled ride starts in ${Math.round(minutesUntilRide)} minutes`,
            action_url: `/pages/DriverDashboard?ride_id=${scheduled.ride_id}`,
            data: { ride_id: scheduled.ride_id },
            channels: ['push', 'sms']
          });

          await base44.asServiceRole.entities.ScheduledRide.update(scheduled.id, {
            reminder_sent_driver: true
          });

          processed.reminders_sent++;
        }

        // D) Activate ride at scheduled time (with 2 min tolerance)
        if (minutesUntilRide <= 2 && minutesUntilRide >= -5) {
          if (scheduled.driver_assigned && scheduled.driver_email) {
            // Activate ride
            await base44.asServiceRole.entities.Ride.update(scheduled.ride_id, {
              status: 'accepted' // Driver can now start pickup
            });

            await base44.asServiceRole.entities.ScheduledRide.update(scheduled.id, {
              status: 'active'
            });

            // Notify driver to start
            await base44.asServiceRole.functions.invoke('sendNotification', {
              user_email: scheduled.driver_email,
              type: 'ride_started',
              title: '🚗 Time to Start Ride',
              message: 'Your scheduled ride is ready to start',
              action_url: `/pages/DriverDashboard?ride_id=${scheduled.ride_id}`,
              data: { ride_id: scheduled.ride_id },
              channels: ['push']
            });

            processed.rides_activated++;
          } else {
            // Cancel ride if no driver assigned
            await base44.asServiceRole.functions.invoke('cancelRide', {
              ride_id: scheduled.ride_id,
              reason: 'no_driver_found',
              cancelled_by: 'system'
            });

            await base44.asServiceRole.entities.ScheduledRide.update(scheduled.id, {
              status: 'cancelled'
            });

            // Notify passenger
            await base44.asServiceRole.functions.invoke('sendNotification', {
              user_email: scheduled.passenger_email,
              type: 'alert',
              title: '❌ Ride Cancelled',
              message: 'Sorry, we couldn\'t find a driver for your scheduled ride',
              data: { ride_id: scheduled.ride_id },
              channels: ['push', 'email', 'sms']
            });

            processed.rides_cancelled++;
          }
        }

        // E) Cancel if ride is way past scheduled time and no driver
        if (minutesUntilRide < -30 && !scheduled.driver_assigned) {
          await base44.asServiceRole.functions.invoke('cancelRide', {
            ride_id: scheduled.ride_id,
            reason: 'no_driver_found',
            cancelled_by: 'system'
          });

          await base44.asServiceRole.entities.ScheduledRide.update(scheduled.id, {
            status: 'cancelled'
          });

          processed.rides_cancelled++;
        }

      } catch (error) {
        console.error(`Error processing scheduled ride ${scheduled.id}:`, error);
        processed.errors.push({
          ride_id: scheduled.ride_id,
          scheduled_id: scheduled.id,
          error: error.message
        });
      }
    }

    return Response.json({
      success: true,
      processed_at: now.toISOString(),
      total_scheduled_rides: scheduledRides.length,
      summary: processed
    });

  } catch (error) {
    console.error('Cron job error:', error);
    return Response.json({ 
      success: false,
      error: error.message 
    }, { status: 500 });
  }
});