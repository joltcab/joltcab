import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    // Entity automation payload: { event, data: <ride>, old_data, changed_fields, payload_too_large }
    const body = await req.json().catch(() => ({}));
    const ride = body.data || body;

    if (!ride || !ride.id) {
      return Response.json({ error: 'No ride data provided' }, { status: 400 });
    }

    // Only notify on freshly requested rides
    if (ride.status && ride.status !== 'requested') {
      return Response.json({ skipped: true, reason: 'status not requested', ride_id: ride.id });
    }

    // Fetch all admin users
    const admins = await base44.asServiceRole.entities.User.filter({ role: 'admin' });

    if (!admins || admins.length === 0) {
      return Response.json({ success: true, notified: 0, reason: 'no admins' });
    }

    const passenger = ride.passenger_email || 'A passenger';
    const pickup = ride.pickup_location || 'pickup location';
    const dropoff = ride.dropoff_location || 'destination';
    const offer = ride.passenger_offer
      ? ` — Offer: $${Number(ride.passenger_offer).toFixed(2)}`
      : '';
    const payment = ride.payment_method ? ` (${ride.payment_method})` : '';

    const title = '🚕 New Ride Request';
    const message = `${passenger} requested a ride: ${pickup} → ${dropoff}${offer}${payment}`;

    const notifications = admins.map((admin) => ({
      user_email: admin.email,
      type: 'ride_request',
      title,
      message,
      is_read: false,
      action_url: '/AdminPanel',
      data: {
        ride_id: ride.id,
        passenger_email: ride.passenger_email || null,
        pickup_location: ride.pickup_location || null,
        dropoff_location: ride.dropoff_location || null,
        passenger_offer: ride.passenger_offer ?? null,
        payment_method: ride.payment_method || null,
      },
    }));

    const created = await base44.asServiceRole.entities.Notification.bulkCreate(notifications);

    return Response.json({
      success: true,
      notified: created.length,
      ride_id: ride.id,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});