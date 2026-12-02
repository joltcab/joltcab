import { createClientFromRequest } from 'npm:@base44/sdk@0.8.38';
import { getDriverAccess } from '../../shared/driverAccess.ts';

/**
 * VERIFY DRIVER BEFORE ONLINE - Verificación facial obligatoria al activarse
 * para recibir trabajo (no en cada viaje).
 *
 * El conductor toma una selfie al momento de ponerse en línea. Si pasa, recibe
 * un token válido por 8 horas durante las cuales puede aceptar viajes sin
 * volver a verificarse.
 *
 * Si se detecta un cambio de dispositivo, se exige re-verificación.
 */

function generateToken() {
  return Array.from(crypto.getRandomValues(new Uint8Array(24)))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { selfie_file_url, device_fingerprint } = await req.json();

    if (!selfie_file_url) {
      return Response.json({ error: 'Se requiere una foto selfie (selfie_file_url)' }, { status: 400 });
    }

    console.log('🤳 [VerifyDriverOnline] Starting for:', user.email);

    // ========================================
    // 1. Obtener y validar el perfil del conductor
    // ========================================
    const drivers = await base44.asServiceRole.entities.DriverProfile.filter({
      user_email: user.email
    });

    if (!drivers[0]) {
      return Response.json({
        error: 'No tienes un perfil de conductor registrado.'
      }, { status: 404 });
    }

    const driver = drivers[0];

    if (driver.registration_status !== 'active') {
      return Response.json({
        error: `Tu registro no está activo. Estado actual: ${driver.registration_status}.`,
        registration_status: driver.registration_status
      }, { status: 403 });
    }

    if (!driver.identity_verified) {
      return Response.json({
        error: 'Tu identidad no ha sido verificada. Sube tu identificación gubernamental primero.',
        requires_identity_verification: true
      }, { status: 403 });
    }

    if (driver.background_check_status !== 'approved') {
      return Response.json({
        error: 'Tu verificación de antecedentes no ha sido aprobada.',
        background_check_status: driver.background_check_status
      }, { status: 403 });
    }

    // ========================================
    // 1.5. Regla de ACCESO: suscripción activa o pase del día con créditos
    // ========================================
    const access = await getDriverAccess(base44, user.email);
    if (!access.hasAccess) {
      return Response.json({
        error: 'Necesitas un acceso activo para ponerte en línea: suscríbete o recarga un paquete del día.',
        requires_access: true
      }, { status: 403 });
    }

    // ========================================
    // 2. Detectar cambio de dispositivo
    // ========================================
    let deviceChanged = false;
    if (driver.device_fingerprint && device_fingerprint && driver.device_fingerprint !== device_fingerprint) {
      deviceChanged = true;
      console.log('⚠️ [VerifyDriverOnline] Device change detected for:', user.email);
    }

    // ========================================
    // 3. Obtener el ID gubernamental aprobado
    // ========================================
    const govtIdDocs = await base44.asServiceRole.entities.Document.filter({
      user_email: user.email,
      document_type: 'government_id_front',
      status: 'approved'
    });

    const licenseDocs = await base44.asServiceRole.entities.Document.filter({
      user_email: user.email,
      document_type: 'license_front',
      status: 'approved'
    });

    const referenceDoc = govtIdDocs[0] || licenseDocs[0];

    if (!referenceDoc) {
      return Response.json({
        error: 'No se encontró tu identificación aprobada.',
        requires_identity_verification: true
      }, { status: 403 });
    }

    // ========================================
    // 4. Verificación facial con IA
    // ========================================
    console.log('🔍 [VerifyDriverOnline] Running facial comparison...');

    const aiResponse = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt: `You are a biometric security system performing a facial verification for a ride-sharing driver who wants to go ONLINE to receive ride requests.

IMAGE 1: A selfie just taken by the driver.
IMAGE 2: The driver's government-issued ID photo (previously verified and approved).

CRITICAL SECURITY CHECKS:

1. FACE MATCH:
   - Is this the SAME PERSON in both images?
   - Compare facial structure, features, age progression
   - Confidence must be very high (>0.85) to approve

2. LIVENESS:
   - Is IMAGE 1 a real selfie taken just now?
   - Detect if it's a photo of a photo, a screen recording, or a printed image
   - Look for: screen reflections, pixelation patterns, lack of depth

3. IDENTITY LENDING DETECTION:
   - Could someone else be holding the phone?
   - Any signs the person was forced or is impersonating?

Respond ONLY with JSON:
{
  "face_match": boolean,
  "match_confidence": number (0-1),
  "liveness_check": boolean,
  "liveness_confidence": number (0-1),
  "identity_lending_detected": boolean,
  "quality_score": number (0-1),
  "suspicious_indicators": ["list"],
  "recommendation": "approve" | "reject" | "manual_review",
  "overall_confidence": number (0-1),
  "reasoning": "explanation"
}`,
      file_urls: [selfie_file_url, referenceDoc.file_url],
      response_json_schema: {
        type: "object",
        properties: {
          face_match: { type: "boolean" },
          match_confidence: { type: "number" },
          liveness_check: { type: "boolean" },
          liveness_confidence: { type: "number" },
          identity_lending_detected: { type: "boolean" },
          quality_score: { type: "number" },
          suspicious_indicators: { type: "array", items: { type: "string" } },
          recommendation: { type: "string" },
          overall_confidence: { type: "number" },
          reasoning: { type: "string" }
        }
      }
    });

    const verified = aiResponse.face_match &&
                     aiResponse.liveness_check &&
                     !aiResponse.identity_lending_detected &&
                     aiResponse.overall_confidence > 0.85 &&
                     aiResponse.recommendation === 'approve';

    if (!verified) {
      console.log('❌ [VerifyDriverOnline] FAILED:', aiResponse.reasoning);

      if (aiResponse.identity_lending_detected) {
        await base44.asServiceRole.functions.invoke('notifyAdmin', {
          title: '🚨 POSIBLE PRÉSTAMO DE IDENTIDAD',
          message: `El conductor ${user.email} (${driver.full_name}) falló la verificación facial al activarse. Posible préstamo de identidad.`,
          priority: 'high'
        });
      }

      return Response.json({
        success: false,
        verified: false,
        error: aiResponse.identity_lending_detected
          ? 'Se detectó un posible préstamo de identidad. No puedes activarte. Esta acción ha sido reportada.'
          : 'La verificación facial falló. Intenta en un lugar bien iluminado.',
        face_match: aiResponse.face_match,
        liveness: aiResponse.liveness_check,
        identity_lending_detected: aiResponse.identity_lending_detected,
        confidence: aiResponse.overall_confidence,
        reasoning: aiResponse.reasoning
      }, { status: 403 });
    }

    // ========================================
    // 5. Emitir token (8 horas) y activar conductor
    // ========================================
    const token = generateToken();
    const now = new Date();
    const expires = new Date(now.getTime() + 8 * 60 * 60 * 1000); // 8 horas

    await base44.asServiceRole.entities.DriverProfile.update(driver.id, {
      last_face_verification: now.toISOString(),
      face_verification_token: token,
      face_verification_expires: expires.toISOString(),
      device_fingerprint: device_fingerprint || driver.device_fingerprint,
      device_verification_required: false,
      is_online: true
    });

    console.log('✅ [VerifyDriverOnline] Verified and online:', user.email);

    return Response.json({
      success: true,
      verified: true,
      face_verification_token: token,
      expires_at: expires.toISOString(),
      device_changed: deviceChanged,
      driver_email: user.email,
      message: 'Verificación exitosa. Ya estás en línea y puedes recibir solicitudes.'
    });

  } catch (error) {
    console.error('❌ [VerifyDriverOnline] Error:', error);
    return Response.json({
      error: error.message || 'Facial verification failed'
    }, { status: 500 });
  }
});