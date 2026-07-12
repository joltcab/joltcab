import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json();

    // Entity automation payload: { event, data, old_data }
    // Also callable manually with { ride_id }
    const ride = body.data || body;
    const ride_id = body.event?.entity_id || body.ride_id || ride?.id;

    if (!ride || !ride.tenant_id) {
      return Response.json({ skipped: true, reason: 'No tenant_id on ride' });
    }

    // Only process completed rides with a price
    if (ride.status !== 'completed') {
      return Response.json({ skipped: true, reason: 'Ride not completed' });
    }

    const ridePrice = ride.agreed_price || 0;
    if (ridePrice <= 0) {
      return Response.json({ skipped: true, reason: 'No agreed price on ride' });
    }

    // Find active direct referral for this tenant (company referral)
    const directReferrals = await base44.asServiceRole.entities.PlatformReferral.filter({
      tenant_id: ride.tenant_id,
      status: 'active',
      referral_type: 'company',
      commission_type: 'direct'
    });

    let commissionsProcessed = [];

    if (directReferrals && directReferrals.length > 0) {
      for (const referral of directReferrals) {
        // Verify rep is approved before processing commission
        const reps = await base44.asServiceRole.entities.PlatformRep.filter({ user_email: referral.rep_email });
        if (!reps || reps.length === 0 || reps[0].verification_status !== 'approved') {
          commissionsProcessed.push({ referral_id: referral.id, skipped: true, reason: 'rep not verified' });
          continue;
        }
        const rep = reps[0];
        const commission = ridePrice * (referral.commission_rate || 0.01);

        await base44.asServiceRole.entities.PlatformReferral.update(referral.id, {
          total_commission_earned: (referral.total_commission_earned || 0) + commission,
          total_rides_attributed: (referral.total_rides_attributed || 0) + 1
        });

        await base44.asServiceRole.entities.PlatformRep.update(rep.id, {
          total_earned: (rep.total_earned || 0) + commission,
          available_balance: (rep.available_balance || 0) + commission
        });

        commissionsProcessed.push({ referral_id: referral.id, commission, type: 'direct' });
      }
    }

    // Also check indirect referrals (driver/user referred to this tenant)
    const indirectReferrals = await base44.asServiceRole.entities.PlatformReferral.filter({
      tenant_id: ride.tenant_id,
      status: 'active',
      commission_type: 'indirect'
    });

    if (indirectReferrals && indirectReferrals.length > 0) {
      // Check if the ride's driver or passenger was referred
      const driverEmail = ride.driver_email;
      const passengerEmail = ride.passenger_email;

      for (const referral of indirectReferrals) {
        const isMatch = referral.referred_email === driverEmail || referral.referred_email === passengerEmail;
        if (!isMatch) continue;

        // Verify rep is approved before processing commission
        const reps = await base44.asServiceRole.entities.PlatformRep.filter({ user_email: referral.rep_email });
        if (!reps || reps.length === 0 || reps[0].verification_status !== 'approved') {
          commissionsProcessed.push({ referral_id: referral.id, skipped: true, reason: 'rep not verified' });
          continue;
        }
        const rep = reps[0];
        const commission = ridePrice * (referral.commission_rate || 0.005);

        await base44.asServiceRole.entities.PlatformReferral.update(referral.id, {
          total_commission_earned: (referral.total_commission_earned || 0) + commission,
          total_rides_attributed: (referral.total_rides_attributed || 0) + 1
        });

        await base44.asServiceRole.entities.PlatformRep.update(rep.id, {
          total_earned: (rep.total_earned || 0) + commission,
          available_balance: (rep.available_balance || 0) + commission
        });

        commissionsProcessed.push({ referral_id: referral.id, commission, type: 'indirect' });
      }
    }

    return Response.json({
      success: true,
      ride_id,
      commissions: commissionsProcessed
    });
  } catch (error) {
    console.error('processRepCommission error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});