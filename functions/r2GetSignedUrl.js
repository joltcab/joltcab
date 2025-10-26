import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';
import { S3Client, GetObjectCommand } from 'npm:@aws-sdk/client-s3@3.709.0';
import { getSignedUrl } from 'npm:@aws-sdk/s3-request-presigner@3.709.0';

/**
 * R2 GET SIGNED URL - Generate temporary signed URLs for private files
 * Useful for documents that should only be accessible for a limited time
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { file_name, expires_in = 3600 } = await req.json(); // default 1 hour

    if (!file_name) {
      return Response.json({ error: 'file_name is required' }, { status: 400 });
    }

    // Initialize R2 client
    const r2 = new S3Client({
      region: 'auto',
      endpoint: Deno.env.get('R2_ENDPOINT'),
      credentials: {
        accessKeyId: Deno.env.get('R2_ACCESS_KEY_ID'),
        secretAccessKey: Deno.env.get('R2_SECRET_ACCESS_KEY'),
      },
    });

    // Generate signed URL
    const command = new GetObjectCommand({
      Bucket: Deno.env.get('R2_BUCKET_NAME'),
      Key: file_name,
    });

    const signedUrl = await getSignedUrl(r2, command, { expiresIn: expires_in });

    console.log(`🔐 Signed URL generated for: ${file_name}`);

    return Response.json({
      success: true,
      signed_url: signedUrl,
      expires_in: expires_in,
      expires_at: new Date(Date.now() + expires_in * 1000).toISOString(),
    });

  } catch (error) {
    console.error('❌ R2 Signed URL Error:', error);
    return Response.json({
      error: error.message || 'Failed to generate signed URL'
    }, { status: 500 });
  }
});