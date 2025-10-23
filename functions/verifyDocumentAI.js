import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * VERIFY DOCUMENT AI - Verificar documento usando IA (OCR + validación)
 * Extrae:
 * - Nombre completo
 * - Fecha de nacimiento
 * - Número de licencia
 * - Fecha de expiración
 * - Estado/País
 * - Clase de licencia
 * 
 * Valida:
 * - Documento no expirado
 * - Información legible
 * - Formato válido
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user || user.role !== 'admin') {
      return Response.json({ error: 'Admin access required' }, { status: 403 });
    }

    const { document_id, file_url, document_type } = await req.json();

    if (!document_id || !file_url) {
      return Response.json({ error: 'Missing parameters' }, { status: 400 });
    }

    // Solo funciona para licencias
    if (document_type !== 'license_front' && document_type !== 'license_back') {
      return Response.json({ 
        error: 'AI verification only available for driver licenses' 
      }, { status: 400 });
    }

    // Usar InvokeLLM con el archivo para extraer datos
    const extractionPrompt = `Analyze this driver's license image and extract the following information:

- Full Name
- Date of Birth
- License Number
- Expiration Date
- State/Country
- License Class
- Any restrictions or endorsements

Also validate:
- Is the license expired?
- Is the text clearly readable?
- Does it appear to be a valid license format?

Respond ONLY with JSON in this exact format:
{
  "extracted_data": {
    "full_name": "string",
    "date_of_birth": "YYYY-MM-DD",
    "license_number": "string",
    "expiration_date": "YYYY-MM-DD",
    "state": "string",
    "license_class": "string",
    "restrictions": "string"
  },
  "validation": {
    "is_expired": boolean,
    "is_readable": boolean,
    "is_valid_format": boolean,
    "confidence_score": 0.85
  },
  "issues": ["list of any issues found"],
  "recommendation": "approve" or "reject" or "manual_review"
}`;

    const aiResponse = await base44.integrations.Core.InvokeLLM({
      prompt: extractionPrompt,
      file_urls: [file_url],
      response_json_schema: {
        type: "object",
        properties: {
          extracted_data: {
            type: "object",
            properties: {
              full_name: { type: "string" },
              date_of_birth: { type: "string" },
              license_number: { type: "string" },
              expiration_date: { type: "string" },
              state: { type: "string" },
              license_class: { type: "string" },
              restrictions: { type: "string" }
            }
          },
          validation: {
            type: "object",
            properties: {
              is_expired: { type: "boolean" },
              is_readable: { type: "boolean" },
              is_valid_format: { type: "boolean" },
              confidence_score: { type: "number" }
            }
          },
          issues: { type: "array", items: { type: "string" } },
          recommendation: { type: "string" }
        }
      }
    });

    // Actualizar documento basado en la recomendación
    let newStatus = 'pending';
    let rejectionReason = null;

    if (aiResponse.recommendation === 'approve' && aiResponse.validation.confidence_score > 0.8) {
      newStatus = 'approved';
    } else if (aiResponse.recommendation === 'reject') {
      newStatus = 'rejected';
      rejectionReason = aiResponse.issues.join(', ');
    }

    // Actualizar documento
    await base44.asServiceRole.entities.Document.update(document_id, {
      status: newStatus,
      rejection_reason: rejectionReason
    });

    // Si hay extracted_data, actualizar VerificationData
    if (aiResponse.extracted_data && newStatus === 'approved') {
      const doc = await base44.asServiceRole.entities.Document.filter({ id: document_id });
      if (doc[0]) {
        const existingVerification = await base44.asServiceRole.entities.VerificationData.filter({
          user_email: doc[0].user_email
        });

        const verificationData = {
          user_email: doc[0].user_email,
          email_verified: true,
          // Guardar extracted_data como metadata (podrías agregar campos a VerificationData)
        };

        if (existingVerification[0]) {
          await base44.asServiceRole.entities.VerificationData.update(
            existingVerification[0].id,
            verificationData
          );
        } else {
          await base44.asServiceRole.entities.VerificationData.create(verificationData);
        }
      }
    }

    // Notificar al usuario
    const doc = await base44.asServiceRole.entities.Document.filter({ id: document_id });
    if (doc[0]) {
      await base44.asServiceRole.functions.invoke('sendNotification', {
        user_email: doc[0].user_email,
        type: newStatus === 'approved' ? 'info' : 'alert',
        title: newStatus === 'approved' ? '✅ Document Approved' : '⏳ Document Under Review',
        message: newStatus === 'approved' 
          ? `Your ${document_type} has been automatically verified`
          : `Your ${document_type} requires manual review`,
      });
    }

    return Response.json({
      success: true,
      verification: {
        status: newStatus,
        confidence: aiResponse.validation.confidence_score,
        extracted_data: aiResponse.extracted_data,
        issues: aiResponse.issues,
        recommendation: aiResponse.recommendation
      }
    });

  } catch (error) {
    console.error('AI verification error:', error);
    return Response.json({ 
      error: error.message || 'AI verification failed' 
    }, { status: 500 });
  }
});