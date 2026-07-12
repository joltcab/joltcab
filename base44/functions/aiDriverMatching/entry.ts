import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * AI DRIVER MATCHING - Matching inteligente de conductor y pasajero
 * Usa IA para considerar:
 * - Distancia y ETA
 * - Rating y experiencia del conductor
 * - Historial de cancelaciones
 * - Preferencias del pasajero
 * - Compatibilidad (rating cruzado)
 * - Eficiencia de ruta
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
      passenger_email,
      pickup_lat,
      pickup_lng,
      dropoff_lat,
      dropoff_lng,
      service_type_id,
      tenant_id
    } = await req.json();

    // 1. Buscar conductores cercanos (filtrados por empresa y estado)
    const driversResponse = await base44.functions.invoke('findNearbyDrivers', {
      pickup_lat,
      pickup_lng,
      service_type_id,
      max_distance_km: 15,
      min_rating: 3.5,
      limit: 20,
      tenant_id
    });

    if (!driversResponse.data?.success || driversResponse.data.drivers.length === 0) {
      return Response.json({
        success: false,
        message: 'No drivers available',
        matched_driver: null
      });
    }

    const availableDrivers = driversResponse.data.drivers;

    // 2. Obtener historial del pasajero
    const passengerRides = await base44.asServiceRole.entities.Ride.filter({
      passenger_email,
      status: 'completed'
    });

    const passengerCancellations = await base44.asServiceRole.entities.Ride.filter({
      passenger_email,
      status: 'cancelled'
    });

    // 3. Obtener historial de cada conductor
    const driversWithHistory = await Promise.all(
      availableDrivers.map(async (driver) => {
        const driverRides = await base44.asServiceRole.entities.Ride.filter({
          driver_email: driver.driver_email,
          status: 'completed'
        });

        const driverCancellations = await base44.asServiceRole.entities.Ride.filter({
          driver_email: driver.driver_email,
          status: 'cancelled'
        });

        const cancellationRate = driverRides.length > 0 
          ? (driverCancellations.length / (driverRides.length + driverCancellations.length)) * 100
          : 0;

        return {
          ...driver,
          total_completed_rides: driverRides.length,
          cancellation_rate: cancellationRate,
          acceptance_rate: 100 - cancellationRate
        };
      })
    );

    // 4. Preparar datos para IA
    const driversData = driversWithHistory.map(d => ({
      driver_id: d.driver_id,
      driver_name: d.driver_name,
      distance_km: d.distance_km,
      eta_minutes: d.eta_minutes,
      rating: d.rating,
      total_trips: d.total_completed_rides,
      cancellation_rate: d.cancellation_rate,
      vehicle: `${d.vehicle.make} ${d.vehicle.model}`,
      vehicle_year: d.vehicle.year
    }));

    const prompt = `You are an intelligent driver-matching AI for a ride-hailing platform.

Passenger Info:
- Total rides: ${passengerRides.length}
- Cancellations: ${passengerCancellations.length}
- Pickup: ${pickup_lat}, ${pickup_lng}
- Dropoff: ${dropoff_lat}, ${dropoff_lng}

Available Drivers:
${JSON.stringify(driversData, null, 2)}

Your task: Select the BEST driver considering:
1. Proximity (shorter distance = better)
2. ETA (faster arrival = better)
3. Driver rating (higher = better)
4. Experience (more trips = better)
5. Reliability (lower cancellation rate = better)
6. Vehicle quality (newer = better)

Prioritize:
- Distance and ETA (40% weight)
- Driver rating (30% weight)
- Reliability (20% weight)
- Experience (10% weight)

Respond with ONLY a JSON object:
{
  "selected_driver_id": "driver_id_here",
  "reasoning": "Brief explanation",
  "confidence_score": 0.92,
  "alternative_driver_id": "backup_option"
}`;

    const aiResponse = await base44.integrations.Core.InvokeLLM({
      prompt: prompt,
      response_json_schema: {
        type: "object",
        properties: {
          selected_driver_id: { type: "string" },
          reasoning: { type: "string" },
          confidence_score: { type: "number" },
          alternative_driver_id: { type: "string" }
        }
      }
    });

    // 5. Buscar el conductor seleccionado
    const selectedDriver = driversWithHistory.find(
      d => d.driver_id === aiResponse.selected_driver_id
    );

    const alternativeDriver = driversWithHistory.find(
      d => d.driver_id === aiResponse.alternative_driver_id
    );

    if (!selectedDriver) {
      // Fallback: seleccionar el más cercano
      const fallbackDriver = driversWithHistory[0];
      
      return Response.json({
        success: true,
        matched_driver: fallbackDriver,
        alternative_driver: driversWithHistory[1] || null,
        ai_analysis: {
          reasoning: "AI selection failed, used nearest driver",
          confidence_score: 0.5,
          fallback: true
        }
      });
    }

    // 6. Asignar conductor al viaje si ride_id fue proporcionado
    if (ride_id) {
      await base44.asServiceRole.entities.Ride.update(ride_id, {
        driver_email: selectedDriver.driver_email,
        status: 'accepted',
        driver_current_lat: selectedDriver.location.lat,
        driver_current_lng: selectedDriver.location.lng
      });

      // Enviar notificaciones
      await base44.functions.invoke('sendNotification', {
        user_email: selectedDriver.driver_email,
        type: 'ride_request',
        title: 'New Ride Request',
        message: 'You have a new ride request nearby',
        data: { ride_id }
      });

      await base44.functions.invoke('sendNotification', {
        user_email: passenger_email,
        type: 'ride_accepted',
        title: 'Driver Assigned',
        message: `${selectedDriver.driver_name} is on the way!`,
        data: { ride_id, driver_name: selectedDriver.driver_name }
      });
    }

    return Response.json({
      success: true,
      matched_driver: selectedDriver,
      alternative_driver: alternativeDriver || null,
      ai_analysis: {
        reasoning: aiResponse.reasoning,
        confidence_score: aiResponse.confidence_score
      },
      ride_updated: !!ride_id
    });

  } catch (error) {
    console.error('AI driver matching error:', error);
    return Response.json({ 
      error: error.message || 'Failed to match driver' 
    }, { status: 500 });
  }
});