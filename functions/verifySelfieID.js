import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * VERIFY SELFIE ID - Verificar que selfie coincide con ID usando IA
 * Compara:
 * - Selfie con foto de la licencia
 * - Detecta liveness (no es una foto de una foto)
 * - Verifica que la persona sostiene la ID
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { selfie_file_url, license_file_url } = await req.json();

    if (!selfie_file_url || !license_file_url) {
      return Response.json({ error: 'Missing file URLs' }, { status: 400 });
    }

    // Usar IA para comparar rostros
    const verificationPrompt = `Compare these two images:

Image 1: A selfie of a person holding their driver's license
Image 2: The person's driver's license photo

Analyze and determine:
1. Does the person in the selfie match the person in the license photo?
2. Is this a real selfie (liveness check) or a photo of a photo?
3. Is the license clearly visible in the selfie?
4. Are there any suspicious indicators?

Respond ONLY with JSON in this exact format:
{
  "face_match": boolean,
  "match_confidence": 0.92,
  "liveness_check": boolean,
  "license_visible": boolean,
  "issues": ["list of any concerns"],
  "recommendation": "approve" or "reject" or "manual_review",
  "reasoning": "Brief explanation"
}`;

    const aiResponse = await base44.integrations.Core.InvokeLLM({
      prompt: verificationPrompt,
      file_urls: [selfie_file_url, license_file_url],
      response_json_schema: {
        type: "object",
        properties: {
          face_match: { type: "boolean" },
          match_confidence: { type: "number" },
          liveness_check: { type: "boolean" },
          license_visible: { type: "boolean" },
          issues: { type: "array", items: { type: "string" } },
          recommendation: { type: "string" },
          reasoning: { type: "string" }
        }
      }
    });

    // Determinar si verificar
    const verified = aiResponse.face_match && 
                     aiResponse.liveness_check && 
                     aiResponse.license_visible &&
                     aiResponse.match_confidence > 0.85 &&
                     aiResponse.recommendation === 'approve';

    // Actualizar VerificationData
    const verificationData = await base44.entities.VerificationData.filter({
      user_email: user.email
    });

    if (verificationData[0]) {
      await base44.entities.VerificationData.update(verificationData[0].id, {
        selfie_verified: verified,
        selfie_verification_url: selfie_file_url
      });
    } else {
      await base44.entities.VerificationData.create({
        user_email: user.email,
        selfie_verified: verified,
        selfie_verification_url: selfie_file_url
      });
    }

    // Si todo está verificado, iniciar background check automáticamente
    if (verified) {
      // Verificar si tiene todos los documentos aprobados
      const documents = await base44.entities.Document.filter({
        user_email: user.email,
        status: 'approved'
      });

      const requiredDocs = ['license_front', 'license_back', 'vehicle_registration', 'selfie_with_id'];
      const hasAllDocs = requiredDocs.every(docType => 
        documents.some(doc => doc.document_type === docType)
      );

      if (hasAllDocs) {
        // Iniciar background check
        await base44.functions.invoke('backgroundCheck', {
          driver_email: user.email
        });
      }
    }

    return Response.json({
      success: true,
      verification: {
        verified: verified,
        face_match: aiResponse.face_match,
        confidence: aiResponse.match_confidence,
        liveness: aiResponse.liveness_check,
        issues: aiResponse.issues,
        reasoning: aiResponse.reasoning
      }
    });

  } catch (error) {
    console.error('Selfie verification error:', error);
    return Response.json({ 
      error: error.message || 'Selfie verification failed' 
    }, { status: 500 });
  }
});