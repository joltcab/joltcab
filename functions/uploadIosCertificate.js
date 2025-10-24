import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * Upload iOS push notification certificates
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    
    // Verify admin
    const user = await base44.auth.me();
    if (!user || user.role !== 'admin') {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get('file');
    const certType = formData.get('cert_type'); // 'user_cert', 'user_key', 'provider_cert', 'provider_key'

    if (!file) {
      return Response.json({ error: 'No file provided' }, { status: 400 });
    }

    // Upload certificate as private file
    const { file_uri } = await base44.asServiceRole.integrations.Core.UploadPrivateFile({
      file
    });

    // Store in system configuration
    await base44.asServiceRole.entities.SystemConfiguration.create({
      config_key: `ios_${certType}`,
      config_value: file_uri,
      config_category: 'app_config',
      data_type: 'string',
      is_public: false
    });

    return Response.json({
      success: true,
      cert_type: certType
    });

  } catch (error) {
    console.error('Upload certificate error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});