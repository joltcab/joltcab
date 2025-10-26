import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';
import { S3Client, PutObjectCommand } from 'npm:@aws-sdk/client-s3@3.709.0';

/**
 * R2 UPLOAD - Upload files to Cloudflare R2 storage
 * Compatible with all file types: images, documents, videos, etc.
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get form data
    const formData = await req.formData();
    const file = formData.get('file');
    const folder = formData.get('folder') || 'uploads'; // documents, profiles, logos, vehicles, etc.
    const makePublic = formData.get('public') !== 'false'; // default true

    if (!file) {
      return Response.json({ error: 'No file provided' }, { status: 400 });
    }

    // Initialize R2 client (S3-compatible)
    const r2 = new S3Client({
      region: 'auto',
      endpoint: Deno.env.get('R2_ENDPOINT'),
      credentials: {
        accessKeyId: Deno.env.get('R2_ACCESS_KEY_ID'),
        secretAccessKey: Deno.env.get('R2_SECRET_ACCESS_KEY'),
      },
    });

    // Generate unique filename
    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(7);
    const fileExtension = file.name.split('.').pop();
    const fileName = `${folder}/${timestamp}_${randomString}.${fileExtension}`;

    // Convert file to buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = new Uint8Array(arrayBuffer);

    // Determine content type
    const contentType = file.type || 'application/octet-stream';

    // Upload to R2
    const command = new PutObjectCommand({
      Bucket: Deno.env.get('R2_BUCKET_NAME'),
      Key: fileName,
      Body: buffer,
      ContentType: contentType,
      // R2 metadata
      Metadata: {
        uploadedBy: user.email,
        uploadedAt: new Date().toISOString(),
      }
    });

    await r2.send(command);

    // Generate public URL
    const publicUrl = `${Deno.env.get('R2_PUBLIC_URL')}/${fileName}`;

    console.log(`✅ File uploaded to R2: ${fileName}`);

    return Response.json({
      success: true,
      file_url: publicUrl,
      file_name: fileName,
      file_size: buffer.length,
      content_type: contentType,
    });

  } catch (error) {
    console.error('❌ R2 Upload Error:', error);
    return Response.json({
      error: error.message || 'Failed to upload file'
    }, { status: 500 });
  }
});