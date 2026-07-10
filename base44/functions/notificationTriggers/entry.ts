import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * Automated notification triggers
 * Called by webhooks or cron jobs
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    
    const { trigger_type, data } = await req.json();

    switch (trigger_type) {
      case 'ride_requested': {
        // Notify nearby drivers
        const { ride_id, pickup_lat, pickup_lng, passenger_email } = data;
        
        // Get online drivers near pickup location (simplified - in production use geospatial query)
        const onlineDrivers = await base44.asServiceRole.entities.DriverProfile.filter({
          is_online: true,
        });

        for (const driver of onlineDrivers) {
          await base44.asServiceRole.functions.invoke('sendNotification', {
            user_email: driver.user_email,
            type: 'ride_request',
            title: '🚗 New Ride Request',
            message: `A passenger needs a ride near you!`,
            action_url: `/pages/DriverDashboard?ride_id=${ride_id}`,
            data: { ride_id },
            channels: ['push', 'email'],
          });
        }
        break;
      }

      case 'ride_accepted': {
        const { ride_id, passenger_email, driver_email } = data;
        
        await base44.asServiceRole.functions.invoke('sendNotification', {
          user_email: passenger_email,
          type: 'ride_accepted',
          title: '✅ Driver Accepted!',
          message: `Your driver is on the way to pick you up.`,
          action_url: `/pages/TrackRide?ride_id=${ride_id}`,
          data: { ride_id },
          channels: ['push', 'email', 'sms'],
        });
        break;
      }

      case 'ride_completed': {
        const { ride_id, passenger_email, driver_email } = data;
        
        // Notify passenger
        await base44.asServiceRole.functions.invoke('sendNotification', {
          user_email: passenger_email,
          type: 'ride_completed',
          title: '🎉 Ride Completed!',
          message: `Thanks for riding with JoltCab! Please rate your driver.`,
          action_url: `/pages/RideDetail?ride_id=${ride_id}`,
          data: { ride_id },
          channels: ['push', 'email'],
        });

        // Notify driver
        await base44.asServiceRole.functions.invoke('sendNotification', {
          user_email: driver_email,
          type: 'ride_completed',
          title: '✅ Ride Completed!',
          message: `Great job! Don't forget to rate your passenger.`,
          action_url: `/pages/DriverDashboard`,
          data: { ride_id },
          channels: ['push'],
        });
        break;
      }

      case 'payment_received': {
        const { user_email, amount, transaction_id } = data;
        
        await base44.asServiceRole.functions.invoke('sendNotification', {
          user_email,
          type: 'payment',
          title: '💰 Payment Received',
          message: `You received $${amount.toFixed(2)}`,
          action_url: `/pages/TransactionHistory`,
          data: { transaction_id },
          channels: ['push', 'email'],
        });
        break;
      }

      case 'new_rating': {
        const { user_email, rating, ride_id } = data;
        
        const stars = '⭐'.repeat(rating);
        await base44.asServiceRole.functions.invoke('sendNotification', {
          user_email,
          type: 'rating',
          title: `${stars} New Rating!`,
          message: `You received a ${rating}-star rating!`,
          action_url: `/pages/Profile`,
          data: { ride_id },
          channels: ['push'],
        });
        break;
      }

      case 'low_balance': {
        const { user_email, balance } = data;
        
        await base44.asServiceRole.functions.invoke('sendNotification', {
          user_email,
          type: 'alert',
          title: '⚠️ Low Balance Alert',
          message: `Your wallet balance is $${balance.toFixed(2)}. Top up to continue booking rides.`,
          action_url: `/pages/Wallet`,
          data: { balance },
          channels: ['push', 'email'],
        });
        break;
      }

      default:
        return Response.json({ error: 'Unknown trigger type' }, { status: 400 });
    }

    return Response.json({ success: true, trigger_type });

  } catch (error) {
    console.error('Notification trigger error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});