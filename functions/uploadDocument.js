import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * UPLOAD DOCUMENT - Upload driver documents y verificación automática con IA
 * 
 * Flujo:
 * 1. Usuario sube documento
 * 2. Se guarda en la base de datos
 * 3. Automáticamente se invoca verificación con IA
 * 4. Se extrae toda la información (fechas, números, nombres, etc.)
 * 5. Se notifica al usuario del resultado
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Solo drivers pueden subir documentos (o admin)
    if (user.role !== 'driver' && user.role !== 'admin') {
      return Response.json({ error: 'Only drivers can upload documents' }, { status: 403 });
    }

    const formData = await req.formData();
    const file = formData.get('file');
    const document_type = formData.get('document_type');
    const user_email = formData.get('user_email') || user.email;

    if (!file || !document_type) {
      return Response.json({ error: 'Missing file or document_type' }, { status: 400 });
    }

    // Valid document types
    const validTypes = [
      'license_front',
      'license_back',
      'vehicle_registration',
      'vehicle_insurance',
      'selfie_with_id',
      'profile_photo'
    ];

    if (!validTypes.includes(document_type)) {
      return Response.json({ error: 'Invalid document type' }, { status: 400 });
    }

    // Upload file to storage
    const { file_url } = await base44.integrations.Core.UploadFile({ file });

    // Check if document already exists
    const existing = await base44.entities.Document.filter({
      user_email: user_email,
      document_type: document_type
    });

    let document;

    if (existing[0]) {
      // Update existing document
      document = await base44.entities.Document.update(existing[0].id, {
        file_url: file_url,
        status: 'pending',
        rejection_reason: null,
        expiry_notification_sent: false // Reset notification flag
      });
    } else {
      // Create new document
      document = await base44.entities.Document.create({
        user_email: user_email,
        document_type: document_type,
        file_url: file_url,
        status: 'pending'
      });
    }

    console.log(`✅ Document uploaded: ${document_type} for ${user_email}`);

    // AUTO-VERIFICAR CON IA (para documentos que lo soporten)
    const aiVerifiableTypes = ['license_front', 'vehicle_registration', 'vehicle_insurance'];
    
    if (aiVerifiableTypes.includes(document_type)) {
      console.log(`🤖 Starting AI verification for ${document_type}...`);
      
      try {
        // Invocar verificación con IA (usar service role)
        const { data: verificationResult } = await base44.asServiceRole.functions.invoke('verifyDocumentAI', {
          document_id: document.id
        });

        console.log('✅ AI verification completed:', verificationResult);

        return Response.json({
          success: true,
          document: {
            id: document.id,
            file_url: document.file_url,
            status: verificationResult.status,
            expiry_date: verificationResult.expiry_date,
            document_number: verificationResult.document_number,
            is_expired: verificationResult.is_expired,
            days_until_expiry: verificationResult.days_until_expiry,
            uploaded_at: document.created_date
          },
          ai_verification: {
            confidence: verificationResult.confidence,
            recommendation: verificationResult.recommendation,
            reasoning: verificationResult.reasoning,
            extracted_data: verificationResult.extracted_data
          }
        });

      } catch (aiError) {
        console.error('⚠️ AI verification failed:', aiError);
        
        // Si falla la IA, al menos devolver el documento subido
        return Response.json({
          success: true,
          document: {
            id: document.id,
            file_url: document.file_url,
            status: 'pending',
            uploaded_at: document.created_date
          },
          ai_verification_error: aiError.message,
          note: 'Document uploaded but AI verification failed. Admin will review manually.'
        });
      }
    } else {
      // Para selfies y fotos de perfil, no hacer AI verification automática
      return Response.json({
        success: true,
        document: {
          id: document.id,
          file_url: document.file_url,
          status: document.status,
          uploaded_at: document.created_date
        }
      });
    }

  } catch (error) {
    console.error('Upload document error:', error);
    return Response.json({ 
      error: error.message || 'Failed to upload document' 
    }, { status: 500 });
  }
});