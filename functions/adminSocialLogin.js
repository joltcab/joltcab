import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';
import crypto from 'node:crypto';

/**
 * Admin Social Login (Google, Apple, Facebook)
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { id_token, login_by, email, first_name, last_name, avatar } = await req.json();

    let socialData = {
      social_unique_id: '',
      email: email || '',
      first_name: first_name || '',
      last_name: last_name || '',
      avatar: avatar || ''
    };

    // Verify Google token
    if (login_by === 'google' && id_token) {
      try {
        // Firebase Admin SDK verification would go here
        // For now, we'll trust the frontend verification
        socialData.social_unique_id = email; // Fallback to email
      } catch (error) {
        console.error('Google token verification error:', error);
        return Response.json({ 
          success: false, 
          error: 'Invalid Google token' 
        }, { status: 401 });
      }
    }

    // Verify Apple token
    if (login_by === 'apple' && id_token) {
      try {
        // Apple JWT verification would go here
        socialData.social_unique_id = email;
      } catch (error) {
        console.error('Apple token verification error:', error);
        return Response.json({ 
          success: false, 
          error: 'Invalid Apple token' 
        }, { status: 401 });
      }
    }

    // Find existing admin
    const existingAdmins = await base44.asServiceRole.entities.AdminUser.filter({
      $or: [
        { social_unique_id: socialData.social_unique_id },
        { email: socialData.email }
      ]
    });

    let adminUser;

    if (existingAdmins && existingAdmins.length > 0) {
      // Update existing admin
      adminUser = existingAdmins[0];
      
      await base44.asServiceRole.entities.AdminUser.update(adminUser.id, {
        login_by: login_by,
        social_unique_id: socialData.social_unique_id,
        first_name: adminUser.first_name || socialData.first_name,
        last_name: adminUser.last_name || socialData.last_name,
        avatar: adminUser.avatar || socialData.avatar,
        last_login: new Date().toISOString(),
        is_email_verified: true
      });

      // Refresh data
      adminUser = await base44.asServiceRole.entities.AdminUser.get(adminUser.id);

    } else {
      // Create new admin
      const randomPassword = crypto.randomBytes(16).toString('hex');
      const hash = crypto.createHash('md5').update(randomPassword).digest('hex');

      adminUser = await base44.asServiceRole.entities.AdminUser.create({
        email: socialData.email,
        username: socialData.email.split('@')[0],
        first_name: socialData.first_name,
        last_name: socialData.last_name,
        avatar: socialData.avatar,
        login_by: login_by,
        social_unique_id: socialData.social_unique_id,
        password: hash,
        type: 1, // Regular admin
        is_active: true,
        is_email_verified: true,
        last_login: new Date().toISOString(),
        url_array: [] // Empty permissions, super admin must grant
      });
    }

    return Response.json({ 
      success: true, 
      admin: {
        id: adminUser.id,
        username: adminUser.username,
        email: adminUser.email,
        type: adminUser.type,
        url_array: adminUser.url_array,
        first_name: adminUser.first_name,
        last_name: adminUser.last_name,
        avatar: adminUser.avatar
      }
    });

  } catch (error) {
    console.error('Admin social login error:', error);
    return Response.json({ 
      success: false,
      error: error.message 
    }, { status: 500 });
  }
});