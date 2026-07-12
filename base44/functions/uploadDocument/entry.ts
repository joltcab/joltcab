import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * UPLOAD DOCUMENT - Upload driver documents con R2 y verificación automática con IA
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Cualquier usuario autenticado puede subir documentos de identidad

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
      'profile_photo',
      'government_id_front',
      'government_id_back'
    ];

    if (!validTypes.includes(document_type)) {
      return Response.json({ error: 'Invalid document type' }, { status: 400 });
    }

    // Upload file to R2
    const uploadFormData = new FormData();
    uploadFormData.append('file', file);
    uploadFormData.append('folder', 'documents');

    const { data: uploadResult } = await base44.functions.invoke('r2Upload', uploadFormData);
    
    if (!uploadResult.success) {
      throw new Error('Failed to upload file to R2');
    }

    const file_url = uploadResult.file_url;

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
        expiry_notification_sent: false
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

    // AUTO-VERIFICAR CON IA
    const aiVerifiableTypes = ['license_front', 'vehicle_registration', 'vehicle_insurance', 'government_id_front', 'selfie_with_id'];
    
    if (aiVerifiableTypes.includes(document_type)) {
      console.log(`🤖 Starting AI verification for ${document_type}...`);
      
      try {
        const isSelfie = document_type === 'selfie_with_id';
        const functionName = isSelfie ? 'verifySelfieID' : 'verifyDocumentAI';
        const payload = isSelfie 
          ? { selfie_document_id: document.id }
          : { document_id: document.id };
        
        const { data: verificationResult } = await base44.asServiceRole.functions.invoke(functionName, payload);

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
          ai_verification: isSelfie ? {
            verified: verificationResult.verified,
            face_match: verificationResult.face_match,
            match_confidence: verificationResult.match_confidence,
            liveness: verificationResult.liveness,
            overall_confidence: verificationResult.overall_confidence,
            suspicious_indicators: verificationResult.suspicious_indicators,
            reasoning: verificationResult.reasoning
          } : {
            confidence: verificationResult.confidence,
            recommendation: verificationResult.recommendation,
            reasoning: verificationResult.reasoning,
            extracted_data: verificationResult.extracted_data
          }
        });

      } catch (aiError) {
        console.error('⚠️ AI verification failed:', aiError);
        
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