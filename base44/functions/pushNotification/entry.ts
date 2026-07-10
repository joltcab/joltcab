import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * PUSH NOTIFICATION - Enviar notificación push via Firebase FCM
 * Requiere: FIREBASE_SERVER_KEY en variables de entorno
 */

const FIREBASE_SERVER_KEY = Deno.env.get("FIREBASE_SERVER_KEY");

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    // Verificar admin o service role
    if (!user && !req.headers.get('x-service-role')) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { 
      user_email,
      title,
      body,
      data = {},
      icon = '/logo.png',
      click_action = '/'
    } = await req.json();

    if (!user_email || !title || !body) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // 1. Obtener FCM token del usuario
    // Esto debería estar guardado en User o VerificationData cuando el usuario se registra
    const users = await base44.asServiceRole.entities.User.filter({
      email: user_email
    });

    if (!users[0]) {
      return Response.json({ error: 'User not found' }, { status: 404 });
    }

    const targetUser = users[0];

    if (!targetUser.fcm_token) {
      return Response.json({ 
        success: false,
        message: 'User has no FCM token registered' 
      });
    }

    // 2. Enviar notificación a Firebase
    const fcmResponse = await fetch('https://fcm.googleapis.com/fcm/send', {
      method: 'POST',
      headers: {
        'Authorization': `key=${FIREBASE_SERVER_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        to: targetUser.fcm_token,
        notification: {
          title,
          body,
          icon,
          click_action
        },
        data: {
          ...data,
          timestamp: new Date().toISOString()
        },
        priority: 'high'
      })
    });

    const fcmResult = await fcmResponse.json();

    if (!fcmResponse.ok) {
      console.error('FCM error:', fcmResult);
      return Response.json({
        success: false,
        error: 'Failed to send push notification',
        details: fcmResult
      }, { status: 500 });
    }

    return Response.json({
      success: true,
      sent_to: user_email,
      fcm_response: fcmResult
    });

  } catch (error) {
    console.error('Push notification error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});