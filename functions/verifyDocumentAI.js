import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * VERIFY DOCUMENT AI - Verificar documento con IA (OCR + Validation)
 * Extrae información de:
 * - Licencia de conducir (nombre, número, fecha expiración)
 * - Seguro de vehículo
 * - Registro vehicular
 * - Detecta documentos falsos o alterados
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    // Admin only o service role
    if (!user || user.role !== 'admin') {
      if (!req.headers.get('x-service-role')) {
        return Response.json({ error: 'Admin only' }, { status: 401 });
      }
    }

    const { document_id, file_url, document_type } = await req.json();

    if (!document_id || !file_url || !document_type) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // 1. Obtener documento
    const documents = await base44.asServiceRole.entities.Document.filter({ id: document_id });
    
    if (!documents[0]) {
      return Response.json({ error: 'Document not found' }, { status: 404 });
    }

    const document = documents[0];

    // 2. Extraer datos con IA según tipo de documento
    let extractedData = {};
    let validationResult = {
      is_valid: false,
      confidence: 0,
      issues: []
    };

    if (document_type === 'license_front') {
      // Extraer datos de licencia de conducir
      const prompt = `Analyze this driver's license (front side) image and extract the following information in JSON format:

{
  "full_name": "string",
  "license_number": "string",
  "date_of_birth": "YYYY-MM-DD",
  "expiration_date": "YYYY-MM-DD",
  "state": "string",
  "class": "string",
  "is_valid": boolean (check if not expired, not blurry, not fake),
  "confidence": number (0-1),
  "issues": ["list of any issues detected"]
}

Return ONLY the JSON, no other text.`;

      const aiResponse = await base44.integrations.Core.InvokeLLM({
        prompt: prompt,
        file_urls: [file_url],
        response_json_schema: {
          type: "object",
          properties: {
            full_name: { type: "string" },
            license_number: { type: "string" },
            date_of_birth: { type: "string" },
            expiration_date: { type: "string" },
            state: { type: "string" },
            class: { type: "string" },
            is_valid: { type: "boolean" },
            confidence: { type: "number" },
            issues: { type: "array", items: { type: "string" } }
          }
        }
      });

      extractedData = aiResponse;
      validationResult = {
        is_valid: aiResponse.is_valid,
        confidence: aiResponse.confidence,
        issues: aiResponse.issues || []
      };

      // Verificar fecha de expiración
      if (aiResponse.expiration_date) {
        const expirationDate = new Date(aiResponse.expiration_date);
        const now = new Date();
        
        if (expirationDate < now) {
          validationResult.is_valid = false;
          validationResult.issues.push('License is expired');
        }
      }

    } else if (document_type === 'vehicle_insurance') {
      // Extraer datos de seguro
      const prompt = `Analyze this vehicle insurance document and extract:

{
  "policy_number": "string",
  "vehicle_make": "string",
  "vehicle_model": "string",
  "vehicle_year": "string",
  "coverage_start_date": "YYYY-MM-DD",
  "coverage_end_date": "YYYY-MM-DD",
  "is_valid": boolean,
  "confidence": number,
  "issues": []
}`;

      const aiResponse = await base44.integrations.Core.InvokeLLM({
        prompt: prompt,
        file_urls: [file_url],
        response_json_schema: {
          type: "object",
          properties: {
            policy_number: { type: "string" },
            vehicle_make: { type: "string" },
            vehicle_model: { type: "string" },
            vehicle_year: { type: "string" },
            coverage_start_date: { type: "string" },
            coverage_end_date: { type: "string" },
            is_valid: { type: "boolean" },
            confidence: { type: "number" },
            issues: { type: "array" }
          }
        }
      });

      extractedData = aiResponse;
      validationResult = {
        is_valid: aiResponse.is_valid,
        confidence: aiResponse.confidence,
        issues: aiResponse.issues || []
      };

    } else if (document_type === 'vehicle_registration') {
      // Extraer datos de registro vehicular
      const prompt = `Analyze this vehicle registration and extract:

{
  "plate_number": "string",
  "vin": "string",
  "make": "string",
  "model": "string",
  "year": "string",
  "registration_expiration": "YYYY-MM-DD",
  "is_valid": boolean,
  "confidence": number,
  "issues": []
}`;

      const aiResponse = await base44.integrations.Core.InvokeLLM({
        prompt: prompt,
        file_urls: [file_url],
        response_json_schema: {
          type: "object",
          properties: {
            plate_number: { type: "string" },
            vin: { type: "string" },
            make: { type: "string" },
            model: { type: "string" },
            year: { type: "string" },
            registration_expiration: { type: "string" },
            is_valid: { type: "boolean" },
            confidence: { type: "number" },
            issues: { type: "array" }
          }
        }
      });

      extractedData = aiResponse;
      validationResult = {
        is_valid: aiResponse.is_valid,
        confidence: aiResponse.confidence,
        issues: aiResponse.issues || []
      };
    }

    // 3. Actualizar documento con resultado
    const newStatus = validationResult.is_valid && validationResult.confidence > 0.7 
      ? 'approved' 
      : validationResult.confidence > 0.5 
        ? 'pending' 
        : 'rejected';

    await base44.asServiceRole.entities.Document.update(document_id, {
      status: newStatus,
      rejection_reason: validationResult.issues.length > 0 
        ? validationResult.issues.join(', ') 
        : null
    });

    // 4. Si hay datos extraídos, actualizar perfil del conductor
    if (document_type === 'license_front' && extractedData.full_name) {
      // Guardar en VerificationData
      const verificationData = await base44.asServiceRole.entities.VerificationData.filter({
        user_email: document.user_email
      });

      if (verificationData[0]) {
        await base44.asServiceRole.entities.VerificationData.update(verificationData[0].id, {
          license_data: extractedData
        });
      } else {
        await base44.asServiceRole.entities.VerificationData.create({
          user_email: document.user_email,
          license_data: extractedData
        });
      }
    }

    // 5. Notificar resultado
    await base44.asServiceRole.functions.invoke('sendNotification', {
      user_email: document.user_email,
      type: newStatus === 'approved' ? 'info' : 'alert',
      title: newStatus === 'approved' ? '✅ Document Approved' : '❌ Document Needs Review',
      message: newStatus === 'approved' 
        ? `Your ${document_type} has been verified`
        : `Your ${document_type} requires attention: ${validationResult.issues.join(', ')}`,
      data: { document_id, document_type }
    });

    return Response.json({
      success: true,
      document_id,
      verification: {
        status: newStatus,
        extracted_data: extractedData,
        validation: validationResult
      }
    });

  } catch (error) {
    console.error('Verify document AI error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});