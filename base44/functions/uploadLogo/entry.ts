import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * Upload logo images for the app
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
    const type = formData.get('type'); // 'logo', 'title', 'mail_title', 'authorised', 'user_logo'

    if (!file) {
      return Response.json({ error: 'No file provided' }, { status: 400 });
    }

    // Define file names based on type
    const fileNames = {
      logo: 'logo.png',
      title: 'title_image.png',
      mail_title: 'mail_title_image.png',
      authorised: 'authorised_image.png',
      user_logo: 'user_logo.png'
    };

    const fileName = fileNames[type] || 'logo.png';

    // Upload file
    const { file_url } = await base44.integrations.Core.UploadFile({
      file
    });

    // Store in system configuration
    await base44.asServiceRole.entities.SystemConfiguration.create({
      config_key: `${type}_url`,
      config_value: file_url,
      config_category: 'theme',
      data_type: 'string',
      is_public: true
    });

    return Response.json({
      success: true,
      file_url,
      type
    });

  } catch (error) {
    console.error('Upload logo error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});