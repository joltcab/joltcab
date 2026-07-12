import { createClientFromRequest } from 'npm:@base44/sdk@0.8.38';

/**
 * VERIFY DRIVER BEFORE RIDE - Verificación facial obligatoria antes de
 * que un conductor pueda aceptar un viaje.
 *
 * Validaciones:
 * 1. El conductor debe tener perfil activo e identity_verified
 * 2. Compara el selfie en tiempo real con la foto del ID gubernamental aprobado
 * 3. Verifica liveness (no es foto de foto/pantalla)
 * 4. Emite un token temporal (5 min) que se debe presentar al aceptar el viaje
 *
 * Esto impide que un conductor preste su identidad a otro conductor.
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

    const { selfie_file_url, vehicle_plate } = await req.json();

    if (!selfie_file_url) {
      return Response.json({ error: 'Se requiere una foto selfie (selfie_file_url)' }, { status: 400 });
    }

    console.log('🤳 [VerifyDriverBeforeRide] Starting for:', user.email);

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

    // El conductor debe estar activo y verificado
    if (driver.registration_status !== 'active') {
      return Response.json({
        error: `Tu registro no está activo. Estado actual: ${driver.registration_status}. Completa tu verificación antes de aceptar viajes.`,
        registration_status: driver.registration_status
      }, { status: 403 });
    }

    if (!driver.identity_verified) {
      return Response.json({
        error: 'Tu identidad no ha sido verificada. Sube y verifica tu identificación gubernamental primero.',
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
    // 2. Validar que el vehículo coincida con el perfil registrado
    // ========================================
    if (vehicle_plate) {
      const registeredPlate = (driver.vehicle_plate || '').toUpperCase().replace(/\s/g, '');
      const providedPlate = vehicle_plate.toUpperCase().replace(/\s/g, '');

      if (registeredPlate !== providedPlate) {
        return Response.json({
          error: 'El vehículo no coincide con el registrado en tu perfil. No puedes usar un vehículo diferente al verificado.',
          registered_vehicle: `${driver.vehicle_make} ${driver.vehicle_model} (${driver.vehicle_plate})`,
          provided_plate: vehicle_plate,
          vehicle_mismatch: true
        }, { status: 403 });
      }
    }

    // ========================================
    // 3. Obtener el ID gubernamental aprobado del conductor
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
        error: 'No se encontró tu identificación gubernamental aprobada. No puedes aceptar viajes sin un ID verificado.',
        requires_identity_verification: true
      }, { status: 403 });
    }

    // ========================================
    // 4. Verificación facial con IA
    // ========================================
    console.log('🔍 [VerifyDriverBeforeRide] Running facial comparison...');

    const aiResponse = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt: `You are a biometric security system performing a REAL-TIME facial verification for a ride-sharing platform.

IMAGE 1: A selfie just taken by a driver who wants to accept a ride.
IMAGE 2: The driver's government-issued ID photo (previously verified and approved).

CRITICAL SECURITY CHECKS:

1. FACE MATCH:
   - Is this the SAME PERSON in both images?
   - Compare facial structure, features, age progression
   - Confidence must be very high (>0.90) to approve

2. LIVENESS (CRITICAL - prevents identity lending):
   - Is IMAGE 1 a real selfie taken just now?
   - Detect if it's a photo of a photo, a screen recording, or a printed image
   - Look for: screen reflections, pixelation patterns, lack of depth, edges of a phone/screen
   - A FAILED liveness check means someone is trying to use another person's identity

3. IDENTITY LENDING DETECTION:
   - Could someone else be holding the phone and taking the selfie?
   - Does the selfie look staged or coerced?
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
      console.log('❌ [VerifyDriverBeforeRide] Verification FAILED:', aiResponse.reasoning);

      // Si se detecta préstamo de identidad, notificar al admin
      if (aiResponse.identity_lending_detected) {
        await base44.asServiceRole.functions.invoke('notifyAdmin', {
          title: '🚨 POSIBLE PRÉSTAMO DE IDENTIDAD DETECTADO',
          message: `El conductor ${user.email} (${driver.full_name}) falló la verificación facial antes de aceptar un viaje. Posible préstamo de identidad.`,
          priority: 'high'
        });
      }

      return Response.json({
        success: false,
        verified: false,
        error: aiResponse.identity_lending_detected
          ? 'Se detectó un posible préstamo de identidad. No puedes aceptar viajes. Esta acción ha sido reportada.'
          : 'La verificación facial falló. Debes ser tú quien acepte el viaje. Intenta nuevamente en un lugar bien iluminado.',
        face_match: aiResponse.face_match,
        liveness: aiResponse.liveness_check,
        identity_lending_detected: aiResponse.identity_lending_detected,
        confidence: aiResponse.overall_confidence,
        reasoning: aiResponse.reasoning
      }, { status: 403 });
    }

    // ========================================
    // 5. Emitir token temporal (5 minutos)
    // ========================================
    const token = generateToken();
    const now = new Date();
    const expires = new Date(now.getTime() + 5 * 60 * 1000); // 5 minutos

    await base44.asServiceRole.entities.DriverProfile.update(driver.id, {
      last_face_verification: now.toISOString(),
      face_verification_token: token,
      face_verification_expires: expires.toISOString()
    });

    console.log('✅ [VerifyDriverBeforeRide] Verification passed, token issued for:', user.email);

    return Response.json({
      success: true,
      verified: true,
      face_verification_token: token,
      expires_at: expires.toISOString(),
      driver_email: user.email,
      vehicle_plate: driver.vehicle_plate,
      message: 'Verificación facial exitosa. Ahora puedes aceptar el viaje.'
    });

  } catch (error) {
    console.error('❌ [VerifyDriverBeforeRide] Error:', error);
    return Response.json({
      error: error.message || 'Facial verification failed'
    }, { status: 500 });
  }
});