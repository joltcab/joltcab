import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * VERIFY SELFIE ID - Comparar selfie con ID usando IA
 * Verifica que la persona en la selfie sea la misma que en la licencia
 * Anti-fraude: detecta si es una foto de una foto, deepfake, etc.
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
      return Response.json({ error: 'Both selfie and license URLs required' }, { status: 400 });
    }

    // Usar IA para comparar las dos imágenes
    const prompt = `You are an identity verification AI. Compare these two images:
1. A selfie photo
2. A driver's license photo

Analyze and return JSON:
{
  "match": boolean (do they appear to be the same person?),
  "confidence": number (0-1),
  "liveness_check": boolean (is the selfie a real person, not a photo of a photo?),
  "face_quality": number (0-1),
  "issues": ["list any suspicious elements"],
  "recommendation": "approve" | "review" | "reject"
}`;

    const aiResponse = await base44.integrations.Core.InvokeLLM({
      prompt: prompt,
      file_urls: [selfie_file_url, license_file_url],
      response_json_schema: {
        type: "object",
        properties: {
          match: { type: "boolean" },
          confidence: { type: "number" },
          liveness_check: { type: "boolean" },
          face_quality: { type: "number" },
          issues: { type: "array", items: { type: "string" } },
          recommendation: { type: "string", enum: ["approve", "review", "reject"] }
        }
      }
    });

    // Actualizar VerificationData
    const verificationData = await base44.entities.VerificationData.filter({
      user_email: user.email
    });

    const isVerified = aiResponse.match && 
                       aiResponse.confidence > 0.8 && 
                       aiResponse.liveness_check &&
                       aiResponse.recommendation === 'approve';

    if (verificationData[0]) {
      await base44.entities.VerificationData.update(verificationData[0].id, {
        selfie_verification_url: selfie_file_url,
        selfie_verified: isVerified,
        verification_status: isVerified ? 'verified' : 'in_review'
      });
    } else {
      await base44.entities.VerificationData.create({
        user_email: user.email,
        selfie_verification_url: selfie_file_url,
        selfie_verified: isVerified,
        verification_status: isVerified ? 'verified' : 'in_review'
      });
    }

    // Notificar
    await base44.functions.invoke('sendNotification', {
      user_email: user.email,
      type: isVerified ? 'info' : 'alert',
      title: isVerified ? '✅ Identity Verified' : '⚠️ Verification Pending',
      message: isVerified 
        ? 'Your identity has been verified successfully'
        : 'Your verification is under review. We\'ll notify you once complete.',
      data: { verified: isVerified }
    });

    return Response.json({
      success: true,
      verification: {
        verified: isVerified,
        ai_analysis: aiResponse
      }
    });

  } catch (error) {
    console.error('Verify selfie ID error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});