import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * RATE RIDE - Sistema completo de calificaciones
 * - Pasajero califica conductor
 * - Conductor califica pasajero
 * - Actualiza ratings promedio
 * - Detecta problemas recurrentes
 * - Bonos por buen rating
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
      rating, // 1-5 stars
      comment = null,
      tags = [] // ["Friendly", "Clean car", "Fast", etc.]
    } = await req.json();

    if (!ride_id || !rating) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    if (rating < 1 || rating > 5) {
      return Response.json({ error: 'Rating must be between 1 and 5' }, { status: 400 });
    }

    // 1. Obtener viaje
    const rides = await base44.entities.Ride.filter({ id: ride_id });
    
    if (!rides[0]) {
      return Response.json({ error: 'Ride not found' }, { status: 404 });
    }

    const ride = rides[0];

    // 2. Verificar que el viaje está completado
    if (ride.status !== 'completed') {
      return Response.json({ error: 'Can only rate completed rides' }, { status: 400 });
    }

    // 3. Determinar quién está calificando
    const isPassenger = ride.passenger_email === user.email;
    const isDriver = ride.driver_email === user.email;

    if (!isPassenger && !isDriver) {
      return Response.json({ error: 'Not part of this ride' }, { status: 403 });
    }

    // 4. Verificar que no se haya calificado ya
    if (isPassenger && ride.rating_passenger) {
      return Response.json({ error: 'You already rated this ride' }, { status: 400 });
    }

    if (isDriver && ride.rating_driver) {
      return Response.json({ error: 'You already rated this ride' }, { status: 400 });
    }

    // 5. Crear review
    const review = await base44.entities.Review.create({
      ride_id,
      reviewer_email: user.email,
      reviewee_email: isPassenger ? ride.driver_email : ride.passenger_email,
      review_type: isPassenger ? 'passenger_to_driver' : 'driver_to_passenger',
      rating,
      comment
    });

    // 6. Actualizar rating en el viaje
    if (isPassenger) {
      await base44.entities.Ride.update(ride_id, {
        rating_passenger: rating
      });
    } else {
      await base44.entities.Ride.update(ride_id, {
        rating_driver: rating
      });
    }

    // 7. Recalcular rating promedio del calificado
    const revieweeEmail = isPassenger ? ride.driver_email : ride.passenger_email;
    
    const allReviews = await base44.entities.Review.filter({
      reviewee_email: revieweeEmail
    });

    const avgRating = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;
    const roundedAvg = Math.round(avgRating * 10) / 10;

    // 8. Actualizar profile con nuevo rating
    if (isPassenger) {
      // Actualizar rating del conductor
      const drivers = await base44.entities.DriverProfile.filter({
        user_email: revieweeEmail
      });

      if (drivers[0]) {
        await base44.entities.DriverProfile.update(drivers[0].id, {
          rating: roundedAvg,
          total_trips: (drivers[0].total_trips || 0) + 1
        });

        // 9. Bonus por excelente rating (5 estrellas)
        if (rating === 5 && drivers[0].total_trips > 10) {
          const bonusAmount = 2; // $2 bonus
          await base44.functions.invoke('walletTransfer', {
            to_email: revieweeEmail,
            amount: bonusAmount,
            description: `5-star rating bonus from ride ${ride_id}`,
            ride_id,
            transfer_type: 'bonus'
          });

          await base44.functions.invoke('sendNotification', {
            user_email: revieweeEmail,
            type: 'payment',
            title: '⭐ 5-Star Bonus!',
            message: `You received a $${bonusAmount} bonus for excellent service!`,
            data: { ride_id, bonus: bonusAmount }
          });
        }

        // 10. Alerta por rating bajo recurrente
        if (rating <= 2) {
          // Contar cuántos ratings bajos ha tenido recientemente
          const recentReviews = allReviews
            .filter(r => new Date(r.created_date) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000))
            .sort((a, b) => new Date(b.created_date) - new Date(a.created_date))
            .slice(0, 10);

          const lowRatingsCount = recentReviews.filter(r => r.rating <= 2).length;

          if (lowRatingsCount >= 3) {
            // Notificar a admin
            await base44.functions.invoke('sendNotification', {
              user_email: 'admin@joltcab.com', // TODO: Obtener admin emails
              type: 'alert',
              title: '⚠️ Driver Quality Alert',
              message: `Driver ${revieweeEmail} has received ${lowRatingsCount} low ratings in the past 10 rides`,
              data: { 
                driver_email: revieweeEmail,
                low_ratings_count: lowRatingsCount,
                average_rating: roundedAvg
              }
            });
          }
        }
      }
    } else {
      // Actualizar rating del pasajero (guardarlo en User entity)
      await base44.auth.updateMe({
        passenger_rating: roundedAvg
      });
    }

    // 11. Notificar al calificado
    await base44.functions.invoke('sendNotification', {
      user_email: revieweeEmail,
      type: 'rating',
      title: `⭐ New ${rating}-Star Rating!`,
      message: comment || `You received a ${rating}-star rating`,
      action_url: `/pages/RideDetail?ride_id=${ride_id}`,
      data: { ride_id, rating }
    });

    // 12. Verificar si ambos ya calificaron
    const updatedRide = await base44.entities.Ride.filter({ id: ride_id });
    const bothRated = updatedRide[0].rating_passenger && updatedRide[0].rating_driver;

    return Response.json({
      success: true,
      review: {
        id: review.id,
        rating,
        comment,
        reviewer: user.email,
        reviewee: revieweeEmail
      },
      new_average_rating: roundedAvg,
      total_reviews: allReviews.length,
      both_rated: bothRated
    });

  } catch (error) {
    console.error('Rate ride error:', error);
    return Response.json({ 
      error: error.message || 'Failed to rate ride' 
    }, { status: 500 });
  }
});