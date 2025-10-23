import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * UPLOAD DOCUMENT - Upload driver documents for verification
 * Handles:
 * - Driver license (front/back)
 * - Vehicle registration
 * - Vehicle insurance
 * - Selfie with ID
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Only drivers can upload documents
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
        rejection_reason: null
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

    // Send notification to admins
    await base44.asServiceRole.functions.invoke('sendNotification', {
      user_email: 'admin@joltcab.com', // Should be all admins
      type: 'info',
      title: 'New Document Uploaded',
      message: `${user_email} uploaded ${document_type}`,
      action_url: '/admin/driver-verification'
    });

    return Response.json({
      success: true,
      document: {
        id: document.id,
        file_url: document.file_url,
        status: document.status,
        uploaded_at: document.created_date
      }
    });

  } catch (error) {
    console.error('Upload document error:', error);
    return Response.json({ 
      error: error.message || 'Failed to upload document' 
    }, { status: 500 });
  }
});