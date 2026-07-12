import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * Normaliza un nombre para comparación: minúsculas, sin acentos, sin caracteres especiales
 */
function normalizeName(name) {
  if (!name) return '';
  return name.toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z\s]/g, '')
    .trim()
    .replace(/\s+/g, ' ');
}

/**
 * Compara dos nombres con coincidencia flexible
 * Acepta variaciones como "Juan Pérez" vs "Juan Carlos Pérez"
 */
function namesMatch(name1, name2) {
  const n1 = normalizeName(name1);
  const n2 = normalizeName(name2);
  if (!n1 || !n2) return false;
  if (n1 === n2) return true;
  const parts1 = n1.split(' ');
  const parts2 = n2.split(' ');
  const shorter = parts1.length <= parts2.length ? parts1 : parts2;
  const longer = parts1.length <= parts2.length ? parts2 : parts1;
  return shorter.every(part => longer.includes(part));
}

/**
 * VERIFY DOCUMENT AI - Verificación automática inteligente de documentos con IA
 * 
 * Extrae y valida:
 * - Fecha de vencimiento (para todos los documentos)
 * - Número de documento/ID
 * - Información personal (nombre, fecha de nacimiento, dirección)
 * - Información del vehículo (para registro e insurance)
 * - Validación de autenticidad
 * - Detección de alteraciones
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

    // Construir prompt según tipo de documento
    let prompt = '';
    let expectedFields = {};

    if (document.document_type === 'license_front') {
      prompt = `Analyze this driver's license (front side) thoroughly and extract ALL information:

CRITICAL INFORMATION TO EXTRACT:
1. Full Name (exactly as shown)
2. Date of Birth (format: YYYY-MM-DD)
3. License Number / ID Number
4. Expiration Date (format: YYYY-MM-DD) - VERY IMPORTANT
5. Issue Date (format: YYYY-MM-DD)
6. State/Province/Country of Issue
7. License Class/Category
8. Address (if visible)
9. Height, Weight, Eye Color (if visible)
10. Any restrictions or endorsements

VALIDATION CHECKS:
1. Is the license currently expired? Check today's date vs expiration date
2. Is the text clearly readable and not blurred?
3. Does it appear to be a genuine government-issued document?
4. Is the photo visible and matches the person?
5. Are there any signs of tampering, photoshop, or forgery?
6. Is the document physically damaged or altered?
7. Are the security features present (holograms, watermarks)?

QUALITY ASSESSMENT:
- Image clarity (1-10)
- Document condition (1-10)
- Confidence in authenticity (0-1)

Respond ONLY with JSON in this exact format:
{
  "extracted_data": {
    "full_name": "string",
    "date_of_birth": "YYYY-MM-DD",
    "license_number": "string",
    "expiration_date": "YYYY-MM-DD",
    "issue_date": "YYYY-MM-DD",
    "state": "string",
    "license_class": "string",
    "address": "string or null",
    "height": "string or null",
    "weight": "string or null",
    "eye_color": "string or null",
    "restrictions": "string or null"
  },
  "validation": {
    "is_expired": boolean,
    "days_until_expiry": number,
    "is_readable": boolean,
    "is_genuine": boolean,
    "photo_visible": boolean,
    "security_features_present": boolean,
    "confidence_score": 0.95
  },
  "quality": {
    "image_clarity": 8,
    "document_condition": 9,
    "overall_quality": "excellent/good/fair/poor"
  },
  "issues": ["list any concerns or red flags"],
  "recommendation": "approve" or "reject" or "manual_review",
  "reasoning": "Detailed explanation of decision"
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
              issue_date: { type: "string" },
              state: { type: "string" },
              license_class: { type: "string" },
              address: { type: ["string", "null"] },
              height: { type: ["string", "null"] },
              weight: { type: ["string", "null"] },
              eye_color: { type: ["string", "null"] },
              restrictions: { type: ["string", "null"] }
            }
          },
          validation: {
            type: "object",
            properties: {
              is_expired: { type: "boolean" },
              days_until_expiry: { type: "number" },
              is_readable: { type: "boolean" },
              is_genuine: { type: "boolean" },
              photo_visible: { type: "boolean" },
              security_features_present: { type: "boolean" },
              confidence_score: { type: "number" }
            }
          },
          quality: {
            type: "object",
            properties: {
              image_clarity: { type: "number" },
              document_condition: { type: "number" },
              overall_quality: { type: "string" }
            }
          },
          issues: { type: "array", items: { type: "string" } },
          recommendation: { type: "string" },
          reasoning: { type: "string" }
        }
      };
    } 
    
    else if (document.document_type === 'vehicle_registration') {
      prompt = `Analyze this vehicle registration document and extract ALL information:

CRITICAL INFORMATION:
1. Vehicle Make (Brand)
2. Vehicle Model
3. Vehicle Year
4. VIN (Vehicle Identification Number) - 17 characters
5. License Plate Number
6. Owner Name (exactly as shown)
7. Registration Expiration Date (format: YYYY-MM-DD) - VERY IMPORTANT
8. Registration Issue Date (format: YYYY-MM-DD)
9. State/Province of Registration
10. Vehicle Color
11. Vehicle Type/Body Style

VALIDATION:
1. Is registration currently expired?
2. Is the document readable?
3. Does it appear genuine?
4. VIN format validation (17 alphanumeric characters)

Respond ONLY with JSON in this exact format:
{
  "extracted_data": {
    "vehicle_make": "string",
    "vehicle_model": "string",
    "vehicle_year": "string",
    "vin": "string",
    "plate_number": "string",
    "owner_name": "string",
    "expiration_date": "YYYY-MM-DD",
    "issue_date": "YYYY-MM-DD",
    "state": "string",
    "vehicle_color": "string or null",
    "vehicle_type": "string or null"
  },
  "validation": {
    "is_expired": boolean,
    "days_until_expiry": number,
    "is_readable": boolean,
    "is_genuine": boolean,
    "vin_valid_format": boolean,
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
              expiration_date: { type: "string" },
              issue_date: { type: "string" },
              state: { type: "string" },
              vehicle_color: { type: ["string", "null"] },
              vehicle_type: { type: ["string", "null"] }
            }
          },
          validation: {
            type: "object",
            properties: {
              is_expired: { type: "boolean" },
              days_until_expiry: { type: "number" },
              is_readable: { type: "boolean" },
              is_genuine: { type: "boolean" },
              vin_valid_format: { type: "boolean" },
              confidence_score: { type: "number" }
            }
          },
          issues: { type: "array", items: { type: "string" } },
          recommendation: { type: "string" },
          reasoning: { type: "string" }
        }
      };
    } 
    
    else if (document.document_type === 'vehicle_insurance') {
      prompt = `Analyze this vehicle insurance document and extract ALL information:

CRITICAL INFORMATION:
1. Insurance Company Name
2. Policy Number
3. Policy Holder Name (exactly as shown)
4. Vehicle Information (Make, Model, VIN, Plate)
5. Coverage Start Date (format: YYYY-MM-DD)
6. Coverage End Date / Expiration (format: YYYY-MM-DD) - VERY IMPORTANT
7. Coverage Types (Liability, Comprehensive, Collision, etc.)
8. Coverage Limits
9. Premium Amount

VALIDATION:
1. Is insurance currently active/valid?
2. Is it expired?
3. Is document readable?
4. Does it appear genuine?

Respond ONLY with JSON:
{
  "extracted_data": {
    "insurance_company": "string",
    "policy_number": "string",
    "policy_holder": "string",
    "vehicle_info": "string",
    "start_date": "YYYY-MM-DD",
    "expiration_date": "YYYY-MM-DD",
    "coverage_types": ["liability", "comprehensive"],
    "coverage_limits": "string or null",
    "premium_amount": "string or null"
  },
  "validation": {
    "is_active": boolean,
    "is_expired": boolean,
    "days_until_expiry": number,
    "is_readable": boolean,
    "is_genuine": boolean,
    "confidence_score": 0.88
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
              insurance_company: { type: "string" },
              policy_number: { type: "string" },
              policy_holder: { type: "string" },
              vehicle_info: { type: "string" },
              start_date: { type: "string" },
              expiration_date: { type: "string" },
              coverage_types: { type: "array", items: { type: "string" } },
              coverage_limits: { type: ["string", "null"] },
              premium_amount: { type: ["string", "null"] }
            }
          },
          validation: {
            type: "object",
            properties: {
              is_active: { type: "boolean" },
              is_expired: { type: "boolean" },
              days_until_expiry: { type: "number" },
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
    
    else if (document.document_type === 'government_id_front') {
      prompt = `Analyze this government-issued identification document (passport, national ID card, or driver's license used as ID).

CRITICAL INFORMATION TO EXTRACT:
1. Full Name (exactly as shown)
2. Document Number / ID Number
3. Date of Birth (format: YYYY-MM-DD)
4. Expiration Date (format: YYYY-MM-DD) - VERY IMPORTANT
5. Issue Date (format: YYYY-MM-DD if visible)
6. Issuing Country
7. Nationality
8. Document Type (passport, national_id, driver_license)

VALIDATION CHECKS:
1. Is this a genuine, government-issued document (not fake, photocopy, screenshot, or digital creation)?
2. Is the document currently expired? Check today's date vs expiration date
3. Is the text clearly readable and not blurred?
4. Does the photo visible and matches the person?
5. Are there signs of tampering, photoshop, or forgery?
6. Are security features present (holograms, watermarks, microprint)?
7. Is the document physically damaged or altered?

QUALITY ASSESSMENT:
- Image clarity (1-10)
- Document condition (1-10)
- Confidence in authenticity (0-1)

Respond ONLY with JSON in this exact format:
{
  "extracted_data": {
    "full_name": "string",
    "document_number": "string",
    "date_of_birth": "YYYY-MM-DD",
    "expiration_date": "YYYY-MM-DD",
    "issue_date": "YYYY-MM-DD",
    "issuing_country": "string",
    "nationality": "string",
    "document_type": "string"
  },
  "validation": {
    "is_expired": boolean,
    "days_until_expiry": number,
    "is_readable": boolean,
    "is_genuine": boolean,
    "is_government_issued": boolean,
    "photo_visible": boolean,
    "security_features_present": boolean,
    "confidence_score": 0.95
  },
  "quality": {
    "image_clarity": 8,
    "document_condition": 9,
    "overall_quality": "excellent/good/fair/poor"
  },
  "issues": ["list any concerns or red flags"],
  "recommendation": "approve" or "reject" or "manual_review",
  "reasoning": "Detailed explanation of decision"
}`;

      expectedFields = {
        type: "object",
        properties: {
          extracted_data: {
            type: "object",
            properties: {
              full_name: { type: "string" },
              document_number: { type: "string" },
              date_of_birth: { type: "string" },
              expiration_date: { type: "string" },
              issue_date: { type: "string" },
              issuing_country: { type: "string" },
              nationality: { type: "string" },
              document_type: { type: "string" }
            }
          },
          validation: {
            type: "object",
            properties: {
              is_expired: { type: "boolean" },
              days_until_expiry: { type: "number" },
              is_readable: { type: "boolean" },
              is_genuine: { type: "boolean" },
              is_government_issued: { type: "boolean" },
              photo_visible: { type: "boolean" },
              security_features_present: { type: "boolean" },
              confidence_score: { type: "number" }
            }
          },
          quality: {
            type: "object",
            properties: {
              image_clarity: { type: "number" },
              document_condition: { type: "number" },
              overall_quality: { type: "string" }
            }
          },
          issues: { type: "array", items: { type: "string" } },
          recommendation: { type: "string" },
          reasoning: { type: "string" }
        }
      };
    } 
    
    else {
      return Response.json({ 
        error: `AI verification not supported for ${document.document_type}` 
      }, { status: 400 });
    }

    console.log(`🔍 Verifying ${document.document_type} with AI...`);

    // Llamar a la IA
    const aiResponse = await base44.integrations.Core.InvokeLLM({
      prompt: prompt,
      file_urls: [document.file_url],
      response_json_schema: expectedFields
    });

    console.log('🤖 AI Response:', JSON.stringify(aiResponse, null, 2));

    // Determinar nuevo estado del documento
    let newStatus = 'pending';
    let rejectionReason = null;
    let isExpired = false;

    // Verificar si está expirado
    if (aiResponse.validation?.is_expired === true) {
      newStatus = 'expired';
      rejectionReason = 'Document is expired. Please upload a valid document.';
      isExpired = true;
    } else if (aiResponse.recommendation === 'approve' && aiResponse.validation.confidence_score > 0.80) {
      newStatus = 'approved';
    } else if (aiResponse.recommendation === 'reject') {
      newStatus = 'rejected';
      rejectionReason = aiResponse.issues.join(', ');
    } else {
      // manual_review - dejar en pending
      newStatus = 'pending';
    }

    // ── VALIDACIÓN CRUZADA: el nombre en el documento debe coincidir con el nombre registrado del usuario ──
    if (newStatus === 'approved') {
      const users = await base44.asServiceRole.entities.User.filter({ email: document.user_email });
      const registeredName = users[0]?.full_name;
      const extractedName = aiResponse.extracted_data?.full_name || 
                           aiResponse.extracted_data?.owner_name || 
                           aiResponse.extracted_data?.policy_holder || 
                           null;

      if (registeredName && extractedName) {
        if (!namesMatch(extractedName, registeredName)) {
          newStatus = 'rejected';
          rejectionReason = `El nombre en el documento ("${extractedName}") no coincide con el nombre registrado del usuario ("${registeredName}").`;
          console.log(`❌ Name mismatch: document="${extractedName}" vs registered="${registeredName}"`);
        } else {
          console.log(`✅ Name match verified: "${extractedName}" matches "${registeredName}"`);
        }
      } else if (!extractedName) {
        newStatus = 'pending';
        console.log('⚠️ Could not extract name from document — requiring manual review');
      }
    }

    // Extraer fecha de vencimiento
    const expiryDate = aiResponse.extracted_data?.expiration_date || null;
    const documentNumber = aiResponse.extracted_data?.license_number || 
                          aiResponse.extracted_data?.vin || 
                          aiResponse.extracted_data?.policy_number || 
                          null;
    const fullName = aiResponse.extracted_data?.full_name || 
                    aiResponse.extracted_data?.owner_name || 
                    aiResponse.extracted_data?.policy_holder || 
                    null;
    const dateOfBirth = aiResponse.extracted_data?.date_of_birth || null;

    // Actualizar documento con TODA la información extraída
    await base44.asServiceRole.entities.Document.update(document_id, {
      status: newStatus,
      rejection_reason: rejectionReason,
      ai_verification_data: JSON.stringify(aiResponse),
      expiry_date: expiryDate,
      document_number: documentNumber,
      full_name_on_document: fullName,
      date_of_birth: dateOfBirth,
      is_expired: isExpired,
      extracted_data: aiResponse.extracted_data
    });

    // Si se aprobó la licencia, actualizar User y DriverProfile con datos extraídos
    if (newStatus === 'approved' && document.document_type === 'license_front' && aiResponse.extracted_data) {
      // Actualizar User entity con nombre completo
      const users = await base44.asServiceRole.entities.User.filter({
        email: document.user_email
      });
      
      if (users[0] && aiResponse.extracted_data.full_name) {
        await base44.asServiceRole.entities.User.update(users[0].id, {
          full_name: aiResponse.extracted_data.full_name
        });
      }

      // Actualizar DriverProfile si existe
      const driverProfiles = await base44.asServiceRole.entities.DriverProfile.filter({
        user_email: document.user_email
      });

      if (driverProfiles[0]) {
        await base44.asServiceRole.entities.DriverProfile.update(driverProfiles[0].id, {
          // Guardar información adicional en el perfil si es necesario
        });
      }
    }

    // Si se aprobó el registro del vehículo, actualizar DriverProfile
    if (newStatus === 'approved' && document.document_type === 'vehicle_registration' && aiResponse.extracted_data) {
      const driverProfiles = await base44.asServiceRole.entities.DriverProfile.filter({
        user_email: document.user_email
      });

      if (driverProfiles[0]) {
        await base44.asServiceRole.entities.DriverProfile.update(driverProfiles[0].id, {
          vehicle_make: aiResponse.extracted_data.vehicle_make,
          vehicle_model: aiResponse.extracted_data.vehicle_model,
          vehicle_year: aiResponse.extracted_data.vehicle_year,
          vehicle_vin: aiResponse.extracted_data.vin,
          vehicle_plate: aiResponse.extracted_data.plate_number,
          vehicle_color: aiResponse.extracted_data.vehicle_color
        });
      }
    }

    // Notificar al usuario sobre el resultado
    let notificationTitle = '';
    let notificationMessage = '';

    if (newStatus === 'approved') {
      notificationTitle = '✅ Document Approved';
      notificationMessage = `Your ${document.document_type.replace(/_/g, ' ')} has been verified successfully!`;
      
      // Si tiene fecha de vencimiento, avisar
      if (expiryDate && aiResponse.validation?.days_until_expiry) {
        const daysUntilExpiry = aiResponse.validation.days_until_expiry;
        if (daysUntilExpiry <= 30) {
          notificationMessage += ` Note: Document expires in ${daysUntilExpiry} days.`;
        }
      }
    } else if (newStatus === 'expired') {
      notificationTitle = '❌ Document Expired';
      notificationMessage = `Your ${document.document_type.replace(/_/g, ' ')} has expired. Please upload a new valid document.`;
    } else if (newStatus === 'rejected') {
      notificationTitle = '❌ Document Rejected';
      notificationMessage = `Your ${document.document_type.replace(/_/g, ' ')} was rejected: ${aiResponse.reasoning}`;
    } else {
      notificationTitle = '⏳ Document Under Review';
      notificationMessage = `Your ${document.document_type.replace(/_/g, ' ')} requires manual review by our team.`;
    }

    await base44.asServiceRole.functions.invoke('sendNotification', {
      user_email: document.user_email,
      type: newStatus === 'approved' ? 'info' : 'alert',
      title: notificationTitle,
      message: notificationMessage,
      channels: ['push', 'email']
    });

    return Response.json({
      success: true,
      document_id: document_id,
      status: newStatus,
      is_expired: isExpired,
      expiry_date: expiryDate,
      days_until_expiry: aiResponse.validation?.days_until_expiry,
      document_number: documentNumber,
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