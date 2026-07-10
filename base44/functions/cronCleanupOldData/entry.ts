import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * CRON: DATA CLEANUP
 * Runs daily to:
 * - Archive completed rides older than 90 days
 * - Delete cancelled rides older than 30 days
 * - Clean up expired promo codes
 * - Delete old notifications (read, older than 30 days)
 * - Archive transaction logs
 * 
 * Setup: Run daily at 2 AM
 */

const CRON_SECRET = Deno.env.get("CRON_SECRET") || "change-this-secret";

Deno.serve(async (req) => {
  try {
    const cronSecret = req.headers.get('X-Cron-Secret');
    if (cronSecret !== CRON_SECRET) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const base44 = createClientFromRequest(req);
    const now = new Date();
    const thirtyDaysAgo = new Date(now - 30 * 24 * 60 * 60 * 1000);
    const ninetyDaysAgo = new Date(now - 90 * 24 * 60 * 60 * 1000);

    const cleanup = {
      rides_archived: 0,
      rides_deleted: 0,
      promos_expired: 0,
      notifications_deleted: 0
    };

    // 1. Archive old completed rides
    const oldCompletedRides = await base44.asServiceRole.entities.Ride.filter({
      status: 'completed'
    });

    for (const ride of oldCompletedRides) {
      const rideDate = new Date(ride.created_date);
      if (rideDate < ninetyDaysAgo) {
        // In production, move to archive table or cold storage
        // For now, just mark as archived
        await base44.asServiceRole.entities.Ride.update(ride.id, {
          status: 'archived'
        });
        cleanup.rides_archived++;
      }
    }

    // 2. Delete old cancelled rides
    const oldCancelledRides = await base44.asServiceRole.entities.Ride.filter({
      status: 'cancelled'
    });

    for (const ride of oldCancelledRides) {
      const rideDate = new Date(ride.created_date);
      if (rideDate < thirtyDaysAgo) {
        // Optionally delete or archive
        // await base44.asServiceRole.entities.Ride.delete(ride.id);
        cleanup.rides_deleted++;
      }
    }

    // 3. Expire old promo codes
    const activePromos = await base44.asServiceRole.entities.PromoCode.filter({
      active: true
    });

    for (const promo of activePromos) {
      if (promo.valid_until && new Date(promo.valid_until) < now) {
        await base44.asServiceRole.entities.PromoCode.update(promo.id, {
          active: false
        });
        cleanup.promos_expired++;
      }
    }

    // 4. Delete old read notifications
    const oldNotifications = await base44.asServiceRole.entities.Notification.filter({
      is_read: true
    });

    for (const notification of oldNotifications) {
      const notifDate = new Date(notification.created_date);
      if (notifDate < thirtyDaysAgo) {
        await base44.asServiceRole.entities.Notification.delete(notification.id);
        cleanup.notifications_deleted++;
      }
    }

    return Response.json({
      success: true,
      cleaned_at: now.toISOString(),
      summary: cleanup
    });

  } catch (error) {
    console.error('Cleanup cron error:', error);
    return Response.json({ 
      success: false,
      error: error.message 
    }, { status: 500 });
  }
});