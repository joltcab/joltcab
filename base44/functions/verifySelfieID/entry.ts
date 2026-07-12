import { createClientFromRequest } from 'npm:@base44/sdk@0.8.38';

/**
 * VERIFY SELFIE ID - Verificar que selfie coincide con ID usando IA
 * 
 * Compara:
 * - Selfie con foto de la licencia
 * - Detecta liveness (no es una foto de una foto)
 * - Verifica que la persona sostiene la ID
 * - Face matching con alta precisión
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { selfie_document_id } = await req.json();

    if (!selfie_document_id) {
      return Response.json({ error: 'Missing selfie_document_id' }, { status: 400 });
    }

    // Obtener selfie document
    const selfieDoc = await base44.entities.Document.filter({ id: selfie_document_id });
    if (!selfieDoc[0]) {
      return Response.json({ error: 'Selfie document not found' }, { status: 404 });
    }

    const selfie = selfieDoc[0];

    // Obtener documento de identidad aprobado del mismo usuario (ID gubernamental o licencia)
    const govtIdDocs = await base44.entities.Document.filter({
      user_email: selfie.user_email,
      document_type: 'government_id_front',
      status: 'approved'
    });
    const licenseDocs = await base44.entities.Document.filter({
      user_email: selfie.user_email,
      document_type: 'license_front',
      status: 'approved'
    });

    const referenceDoc = govtIdDocs[0] || licenseDocs[0];

    if (!referenceDoc) {
      return Response.json({ 
        error: 'No se encontró un documento de identidad aprobado. Sube y verifica tu identificación gubernamental primero.' 
      }, { status: 400 });
    }

    // Usar IA para comparar rostros
    const verificationPrompt = `Compare these two images for identity verification:

IMAGE 1: A selfie of a person holding their government-issued ID card
IMAGE 2: The person's government-issued ID card photo

ANALYZE AND DETERMINE:

1. FACE MATCHING:
   - Does the person in the selfie match the person in the license photo?
   - Consider facial features, age, gender, ethnicity
   - Account for aging, hairstyle changes, glasses

2. LIVENESS CHECK:
   - Is this a real selfie (taken in real-time)?
   - Or is it a photo of a photo/screen?
   - Look for depth, shadows, screen glare, pixelation

3. ID VISIBILITY:
   - Is the ID card clearly visible in the selfie?
   - Can you read text on the ID?
   - Is the ID physically present (not photoshopped)?

4. QUALITY CHECKS:
   - Is the selfie well-lit and clear?
   - Is the person's face fully visible?
   - Any signs of manipulation or forgery?

5. SUSPICIOUS INDICATORS:
   - Different lighting conditions suggesting photoshop
   - Inconsistent shadows
   - Digital artifacts
   - Screen glare or pixelation
   - Mismatched proportions

Respond ONLY with JSON in this exact format:
{
  "face_match": boolean,
  "match_confidence": 0.92,
  "match_reasoning": "Detailed explanation of facial comparison",
  "liveness_check": boolean,
  "liveness_confidence": 0.95,
  "liveness_reasoning": "Why this is/isn't a real selfie",
  "id_visible": boolean,
  "id_legible": boolean,
  "quality_score": 0.88,
  "suspicious_indicators": ["list any red flags"],
  "recommendation": "approve" or "reject" or "manual_review",
  "overall_confidence": 0.90,
  "reasoning": "Summary explanation of decision"
}`;

    const aiResponse = await base44.integrations.Core.InvokeLLM({
      prompt: verificationPrompt,
      file_urls: [selfie.file_url, referenceDoc.file_url],
      response_json_schema: {
        type: "object",
        properties: {
          face_match: { type: "boolean" },
          match_confidence: { type: "number" },
          match_reasoning: { type: "string" },
          liveness_check: { type: "boolean" },
          liveness_confidence: { type: "number" },
          liveness_reasoning: { type: "string" },
          id_visible: { type: "boolean" },
          id_legible: { type: "boolean" },
          quality_score: { type: "number" },
          suspicious_indicators: { type: "array", items: { type: "string" } },
          recommendation: { type: "string" },
          overall_confidence: { type: "number" },
          reasoning: { type: "string" }
        }
      }
    });

    // Determinar si verificar
    const verified = aiResponse.face_match && 
                     aiResponse.liveness_check && 
                     aiResponse.id_visible &&
                     aiResponse.overall_confidence > 0.85 &&
                     aiResponse.recommendation === 'approve';

    // Actualizar documento selfie
    const newStatus = verified ? 'approved' : 
                     aiResponse.recommendation === 'reject' ? 'rejected' : 
                     'pending';

    await base44.entities.Document.update(selfie_document_id, {
      status: newStatus,
      rejection_reason: verified ? null : aiResponse.suspicious_indicators.join(', '),
      ai_verification_data: JSON.stringify(aiResponse)
    });

    // Actualizar VerificationData
    const verificationData = await base44.entities.VerificationData.filter({
      user_email: user.email
    });

    if (verificationData[0]) {
      await base44.entities.VerificationData.update(verificationData[0].id, {
        selfie_verified: verified,
        selfie_verification_url: selfie.file_url
      });
    } else {
      await base44.entities.VerificationData.create({
        user_email: user.email,
        selfie_verified: verified,
        selfie_verification_url: selfie.file_url
      });
    }

    // Si selfie verificada Y todos los documentos aprobados, iniciar background check automáticamente
    if (verified) {
      const allDocuments = await base44.entities.Document.filter({
        user_email: user.email,
        status: 'approved'
      });

      const requiredDocs = ['license_front', 'license_back', 'vehicle_registration', 'selfie_with_id'];
      const hasAllDocs = requiredDocs.every(docType => 
        allDocuments.some(doc => doc.document_type === docType)
      );

      if (hasAllDocs) {
        // Notificar admin para iniciar background check
        await base44.functions.invoke('notifyAdmin', {
          title: 'Driver Ready for Background Check',
          message: `${user.email} has completed all document verification. Ready for background check.`,
          action_url: '/admin/drivers'
        });
      }
    }

    // Notificar resultado al usuario
    await base44.functions.invoke('sendNotification', {
      user_email: user.email,
      type: verified ? 'info' : 'alert',
      title: verified ? '✅ Selfie Verified' : '❌ Selfie Verification Failed',
      message: verified 
        ? 'Your selfie has been verified successfully!'
        : `Verification failed: ${aiResponse.reasoning}. Please try again.`,
    });

    return Response.json({
      success: true,
      verified: verified,
      status: newStatus,
      face_match: aiResponse.face_match,
      match_confidence: aiResponse.match_confidence,
      liveness: aiResponse.liveness_check,
      overall_confidence: aiResponse.overall_confidence,
      suspicious_indicators: aiResponse.suspicious_indicators,
      reasoning: aiResponse.reasoning
    });

  } catch (error) {
    console.error('Selfie verification error:', error);
    return Response.json({ 
      error: error.message || 'Selfie verification failed' 
    }, { status: 500 });
  }
});