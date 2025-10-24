import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * Send email verification code
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    
    const { user_email, code } = await req.json();

    if (!user_email || !code) {
      return Response.json({ error: 'Missing user_email or code' }, { status: 400 });
    }

    // Get user info
    const users = await base44.asServiceRole.entities.User.filter({ email: user_email });
    const user = users[0];

    if (!user) {
      return Response.json({ error: 'User not found' }, { status: 404 });
    }

    // Send email using template
    const { data } = await base44.asServiceRole.functions.invoke('sendEmail', {
      to: user_email,
      template_key: 'email_verification',
      variables: {
        user_name: user.full_name,
        code: code,
        expiry_minutes: '10'
      }
    });

    return Response.json({ success: true, data });

  } catch (error) {
    console.error('Send verification email error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});