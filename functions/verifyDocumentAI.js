import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * VERIFY DOCUMENT AI - Verificación automática de documentos con IA
 * 
 * Soporta:
 * - Driver License (front/back)
 * - Vehicle Registration
 * - Vehicle Insurance
 * 
 * Extrae y valida:
 * - Texto legible (OCR)
 * - Fecha de expiración
 * - Información personal
 * - Formato válido
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user || user.role !== 'admin') {
      return Response.json({ error: 'Admin access required' }, { status: 403 });
    }

    const { document_id } = await req.json();

    if (!document_id) {
      return Response.json({ error: 'Missing document_id' }, { status: 400 });
    }

    // Obtener documento
    const documents = await base44.asServiceRole.entities.Document.filter({ id: document_id });
    const document = documents[0];

    if (!document) {
      return Response.json({ error: 'Document not found' }, { status: 404 });
    }

    // Solo procesar ciertos tipos
    const processableTypes = ['license_front', 'license_back', 'vehicle_registration', 'vehicle_insurance'];
    if (!processableTypes.includes(document.document_type)) {
      return Response.json({ 
        error: `AI verification not supported for ${document.document_type}` 
      }, { status: 400 });
    }

    // Construir prompt según tipo de documento
    let prompt = '';
    let expectedFields = {};

    if (document.document_type === 'license_front') {
      prompt = `Analyze this driver's license (front) and extract the following information:

REQUIRED FIELDS:
- Full Name
- Date of Birth (format: YYYY-MM-DD)
- License Number
- Expiration Date (format: YYYY-MM-DD)
- State/Country
- License Class

VALIDATION:
1. Is the license expired?
2. Is the text clearly readable?
3. Does it appear to be a genuine license?
4. Is the photo visible and clear?
5. Any signs of tampering or forgery?

Respond ONLY with JSON in this exact format:
{
  "extracted_data": {
    "full_name": "string",
    "date_of_birth": "YYYY-MM-DD",
    "license_number": "string",
    "expiration_date": "YYYY-MM-DD",
    "state": "string",
    "license_class": "string"
  },
  "validation": {
    "is_expired": boolean,
    "is_readable": boolean,
    "is_genuine": boolean,
    "photo_visible": boolean,
    "confidence_score": 0.95
  },
  "issues": ["list any concerns"],
  "recommendation": "approve" or "reject" or "manual_review",
  "reasoning": "Brief explanation"
}`;

      expectedFields = {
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
              license_class: { type: "string" }
            }
          },
          validation: {
            type: "object",
            properties: {
              is_expired: { type: "boolean" },
              is_readable: { type: "boolean" },
              is_genuine: { type: "boolean" },
              photo_visible: { type: "boolean" },
              confidence_score: { type: "number" }
            }
          },
          issues: { type: "array", items: { type: "string" } },
          recommendation: { type: "string" },
          reasoning: { type: "string" }
        }
      };
    } else if (document.document_type === 'vehicle_registration') {
      prompt = `Analyze this vehicle registration document and extract:

REQUIRED FIELDS:
- Vehicle Make
- Vehicle Model
- Vehicle Year
- VIN (Vehicle Identification Number)
- License Plate Number
- Owner Name
- Registration Expiration Date (format: YYYY-MM-DD)

VALIDATION:
1. Is registration expired?
2. Is the document readable?
3. Does it appear genuine?

Respond ONLY with JSON in this exact format:
{
  "extracted_data": {
    "vehicle_make": "string",
    "vehicle_model": "string",
    "vehicle_year": "string",
    "vin": "string",
    "plate_number": "string",
    "owner_name": "string",
    "expiration_date": "YYYY-MM-DD"
  },
  "validation": {
    "is_expired": boolean,
    "is_readable": boolean,
    "is_genuine": boolean,
    "confidence_score": 0.90
  },
  "issues": ["list any concerns"],
  "recommendation": "approve" or "reject" or "manual_review",
  "reasoning": "Brief explanation"
}`;

      expectedFields = {
        type: "object",
        properties: {
          extracted_data: {
            type: "object",
            properties: {
              vehicle_make: { type: "string" },
              vehicle_model: { type: "string" },
              vehicle_year: { type: "string" },
              vin: { type: "string" },
              plate_number: { type: "string" },
              owner_name: { type: "string" },
              expiration_date: { type: "string" }
            }
          },
          validation: {
            type: "object",
            properties: {
              is_expired: { type: "boolean" },
              is_readable: { type: "boolean" },
              is_genuine: { type: "boolean" },
              confidence_score: { type: "number" }
            }
          },
          issues: { type: "array", items: { type: "string" } },
          recommendation: { type: "string" },
          reasoning: { type: "string" }
        }
      };
    } else if (document.document_type === 'vehicle_insurance') {
      prompt = `Analyze this vehicle insurance document and extract:

REQUIRED FIELDS:
- Insurance Company Name
- Policy Number
- Policy Holder Name
- Vehicle Covered (Make/Model)
- Coverage Start Date (YYYY-MM-DD)
- Coverage End Date (YYYY-MM-DD)
- Coverage Type (Liability, Comprehensive, etc.)

VALIDATION:
1. Is insurance active/valid?
2. Is the document readable?
3. Does it appear genuine?

Respond ONLY with JSON.`;

      expectedFields = {
        type: "object",
        properties: {
          extracted_data: {
            type: "object",
            properties: {
              insurance_company: { type: "string" },
              policy_number: { type: "string" },
              policy_holder: { type: "string" },
              vehicle_info: { type: "string" },
              start_date: { type: "string" },
              end_date: { type: "string" },
              coverage_type: { type: "string" }
            }
          },
          validation: {
            type: "object",
            properties: {
              is_active: { type: "boolean" },
              is_readable: { type: "boolean" },
              is_genuine: { type: "boolean" },
              confidence_score: { type: "number" }
            }
          },
          issues: { type: "array", items: { type: "string" } },
          recommendation: { type: "string" },
          reasoning: { type: "string" }
        }
      };
    }

    // Llamar a la IA
    const aiResponse = await base44.integrations.Core.InvokeLLM({
      prompt: prompt,
      file_urls: [document.file_url],
      response_json_schema: expectedFields
    });

    // Determinar nuevo estado del documento
    let newStatus = 'pending';
    let rejectionReason = null;

    if (aiResponse.recommendation === 'approve' && aiResponse.validation.confidence_score > 0.80) {
      newStatus = 'approved';
    } else if (aiResponse.recommendation === 'reject') {
      newStatus = 'rejected';
      rejectionReason = aiResponse.issues.join(', ');
    } else {
      // manual_review - dejar en pending
      newStatus = 'pending';
    }

    // Actualizar documento
    await base44.asServiceRole.entities.Document.update(document_id, {
      status: newStatus,
      rejection_reason: rejectionReason,
      ai_verification_data: JSON.stringify(aiResponse)
    });

    // Si se aprobó la licencia, actualizar DriverProfile con datos extraídos
    if (newStatus === 'approved' && document.document_type === 'license_front') {
      const driverProfiles = await base44.asServiceRole.entities.DriverProfile.filter({
        user_email: document.user_email
      });

      if (driverProfiles[0] && aiResponse.extracted_data) {
        // Guardar nombre completo en User entity también
        const users = await base44.asServiceRole.entities.User.filter({
          email: document.user_email
        });
        if (users[0] && aiResponse.extracted_data.full_name) {
          await base44.asServiceRole.entities.User.update(users[0].id, {
            full_name: aiResponse.extracted_data.full_name
          });
        }
      }
    }

    // Si se aprobó el registro del vehículo, actualizar DriverProfile
    if (newStatus === 'approved' && document.document_type === 'vehicle_registration') {
      const driverProfiles = await base44.asServiceRole.entities.DriverProfile.filter({
        user_email: document.user_email
      });

      if (driverProfiles[0] && aiResponse.extracted_data) {
        await base44.asServiceRole.entities.DriverProfile.update(driverProfiles[0].id, {
          vehicle_make: aiResponse.extracted_data.vehicle_make,
          vehicle_model: aiResponse.extracted_data.vehicle_model,
          vehicle_year: aiResponse.extracted_data.vehicle_year,
          vehicle_vin: aiResponse.extracted_data.vin,
          vehicle_plate: aiResponse.extracted_data.plate_number
        });
      }
    }

    // Notificar al usuario
    await base44.asServiceRole.functions.invoke('sendNotification', {
      user_email: document.user_email,
      type: newStatus === 'approved' ? 'info' : 'alert',
      title: newStatus === 'approved' ? '✅ Document Approved' : '⏳ Document Review',
      message: newStatus === 'approved' 
        ? `Your ${document.document_type} has been verified`
        : `Your ${document.document_type} requires manual review`,
    });

    return Response.json({
      success: true,
      document_id: document_id,
      status: newStatus,
      confidence: aiResponse.validation.confidence_score,
      extracted_data: aiResponse.extracted_data,
      issues: aiResponse.issues,
      recommendation: aiResponse.recommendation,
      reasoning: aiResponse.reasoning
    });

  } catch (error) {
    console.error('AI verification error:', error);
    return Response.json({ 
      error: error.message || 'AI verification failed' 
    }, { status: 500 });
  }
});