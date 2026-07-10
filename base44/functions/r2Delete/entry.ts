import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';
import { S3Client, DeleteObjectCommand } from 'npm:@aws-sdk/client-s3@3.709.0';

/**
 * R2 DELETE - Delete files from Cloudflare R2 storage
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { file_name } = await req.json();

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

    // Delete from R2
    const command = new DeleteObjectCommand({
      Bucket: Deno.env.get('R2_BUCKET_NAME'),
      Key: file_name,
    });

    await r2.send(command);

    console.log(`🗑️ File deleted from R2: ${file_name}`);

    return Response.json({
      success: true,
      message: 'File deleted successfully',
      file_name: file_name,
    });

  } catch (error) {
    console.error('❌ R2 Delete Error:', error);
    return Response.json({
      error: error.message || 'Failed to delete file'
    }, { status: 500 });
  }
});