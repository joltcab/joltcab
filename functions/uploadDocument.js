import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * UPLOAD DOCUMENT - Subir documento de conductor
 * Tipos: license_front, license_back, vehicle_registration, vehicle_insurance, profile_photo
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get('file');
    const documentType = formData.get('document_type');
    const userEmail = formData.get('user_email') || user.email;

    // Solo admin puede subir docs de otros usuarios
    if (userEmail !== user.email && user.role !== 'admin') {
      return Response.json({ error: 'Unauthorized' }, { status: 403 });
    }

    if (!file || !documentType) {
      return Response.json({ error: 'File and document_type required' }, { status: 400 });
    }

    const validTypes = [
      'license_front',
      'license_back',
      'vehicle_registration',
      'vehicle_insurance',
      'profile_photo',
      'selfie_with_id'
    ];

    if (!validTypes.includes(documentType)) {
      return Response.json({ error: 'Invalid document type' }, { status: 400 });
    }

    // 1. Subir archivo a storage
    const uploadResponse = await base44.integrations.Core.UploadFile({ file });
    const fileUrl = uploadResponse.file_url;

    // 2. Crear registro de documento
    const document = await base44.entities.Document.create({
      user_email: userEmail,
      document_type: documentType,
      file_url: fileUrl,
      status: 'pending'
    });

    // 3. Si es licencia de conducir, procesar con IA automáticamente
    if (documentType === 'license_front' || documentType === 'license_back') {
      // Llamar a verificación automática
      try {
        await base44.functions.invoke('verifyDocumentAI', {
          document_id: document.id,
          file_url: fileUrl,
          document_type: documentType
        });
      } catch (error) {
        console.error('Auto-verification failed:', error);
        // No fallar el upload si la verificación falla
      }
    }

    // 4. Notificar a admin
    await base44.functions.invoke('sendNotification', {
      user_email: 'admin@joltcab.com',
      type: 'info',
      title: '📄 New Document Uploaded',
      message: `${user Email} uploaded ${documentType}`,
      data: { document_id: document.id, user_email: userEmail }
    });

    return Response.json({
      success: true,
      document: {
        id: document.id,
        type: documentType,
        file_url: fileUrl,
        status: 'pending',
        uploaded_at: document.created_date
      }
    });

  } catch (error) {
    console.error('Upload document error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});