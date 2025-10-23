import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * REALTIME CONNECTION - WebSocket para tracking en tiempo real
 * Usa Server-Sent Events (SSE) para streaming de datos
 * Casos de uso:
 * - Live driver location tracking
 * - Ride status updates
 * - New ride notifications para drivers
 * - Chat messages
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const url = new URL(req.url);
    const channel = url.searchParams.get('channel'); // ride_tracking, driver_updates, chat, etc.
    const entityId = url.searchParams.get('entity_id'); // ride_id, driver_email, etc.

    if (!channel) {
      return Response.json({ error: 'Channel required' }, { status: 400 });
    }

    // Crear stream de Server-Sent Events
    const stream = new ReadableStream({
      async start(controller) {
        const encoder = new TextEncoder();
        
        // Función para enviar evento
        const sendEvent = (data) => {
          const message = `data: ${JSON.stringify(data)}\n\n`;
          controller.enqueue(encoder.encode(message));
        };

        // Enviar evento de conexión
        sendEvent({ type: 'connected', channel, timestamp: new Date().toISOString() });

        // Polling loop según el canal
        const intervalId = setInterval(async () => {
          try {
            if (channel === 'ride_tracking' && entityId) {
              // Obtener última ubicación del conductor
              const rides = await base44.entities.Ride.filter({ id: entityId });
              
              if (rides[0]) {
                const ride = rides[0];
                
                sendEvent({
                  type: 'location_update',
                  ride_id: entityId,
                  driver_location: {
                    lat: ride.driver_current_lat,
                    lng: ride.driver_current_lng,
                    heading: ride.driver_heading,
                    speed: ride.driver_speed
                  },
                  status: ride.status,
                  timestamp: new Date().toISOString()
                });

                // Si el viaje terminó, cerrar stream
                if (ride.status === 'completed' || ride.status === 'cancelled') {
                  sendEvent({ type: 'ride_ended', ride_id: entityId });
                  clearInterval(intervalId);
                  controller.close();
                }
              }
            } else if (channel === 'driver_updates' && user.role === 'driver') {
              // Buscar nuevos viajes disponibles para el conductor
              const driverProfiles = await base44.entities.DriverProfile.filter({
                user_email: user.email
              });

              if (driverProfiles[0]) {
                const driverProfile = driverProfiles[0];
                
                // Buscar viajes solicitados cerca del conductor
                const nearbyRides = await base44.entities.Ride.filter({
                  status: 'requested'
                });

                // Filtrar por distancia (simplificado)
                const closeRides = nearbyRides.filter(ride => {
                  if (!driverProfile.current_lat || !ride.pickup_lat) return false;
                  
                  const distance = Math.sqrt(
                    Math.pow(ride.pickup_lat - driverProfile.current_lat, 2) + 
                    Math.pow(ride.pickup_lng - driverProfile.current_lng, 2)
                  ) * 111;
                  
                  return distance <= 10; // 10km radius
                });

                if (closeRides.length > 0) {
                  sendEvent({
                    type: 'new_rides_available',
                    count: closeRides.length,
                    rides: closeRides.slice(0, 5), // Top 5 más cercanos
                    timestamp: new Date().toISOString()
                  });
                }
              }
            } else if (channel === 'notifications') {
              // Buscar nuevas notificaciones
              const notifications = await base44.entities.Notification.filter({
                user_email: user.email,
                is_read: false
              });

              if (notifications.length > 0) {
                sendEvent({
                  type: 'new_notifications',
                  count: notifications.length,
                  notifications: notifications.slice(0, 5),
                  timestamp: new Date().toISOString()
                });
              }
            } else if (channel === 'admin_dashboard' && user.role === 'admin') {
              // Dashboard stats en tiempo real
              const activeRides = await base44.entities.Ride.filter({
                status: 'in_progress'
              });

              const onlineDrivers = await base44.entities.DriverProfile.filter({
                is_online: true
              });

              sendEvent({
                type: 'dashboard_update',
                stats: {
                  active_rides: activeRides.length,
                  online_drivers: onlineDrivers.length,
                  timestamp: new Date().toISOString()
                }
              });
            }
          } catch (error) {
            console.error('SSE error:', error);
            sendEvent({ type: 'error', message: error.message });
          }
        }, 5000); // Actualizar cada 5 segundos

        // Cleanup cuando se cierra la conexión
        req.signal.addEventListener('abort', () => {
          clearInterval(intervalId);
          controller.close();
        });
      }
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });

  } catch (error) {
    console.error('Realtime connection error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});