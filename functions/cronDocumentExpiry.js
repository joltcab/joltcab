import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * CRON: DOCUMENT EXPIRY MONITOR
 * 
 * Ejecutar diariamente para:
 * 1. Detectar documentos que vencen en 15 días → Enviar primera notificación
 * 2. Detectar documentos que ya vencieron → Enviar notificación cada 3 días
 * 3. Marcar documentos como expirados
 * 4. Suspender conductores con documentos vencidos
 * 
 * Setup: Configurar cron job diario
 * URL: https://your-app.base44.com/functions/cronDocumentExpiry
 * Schedule: 0 9 * * * (Diario a las 9 AM)
 * Add X-Cron-Secret header
 */

const CRON_SECRET = Deno.env.get("CRON_SECRET") || "change-this-secret";

Deno.serve(async (req) => {
  try {
    // Verificar cron secret
    const cronSecret = req.headers.get('X-Cron-Secret');
    if (cronSecret !== CRON_SECRET) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const base44 = createClientFromRequest(req);
    const now = new Date();
    const results = {
      warning_sent: 0,
      expired_marked: 0,
      reminders_sent: 0,
      drivers_suspended: 0,
      errors: []
    };

    console.log(`📅 Running document expiry check at ${now.toISOString()}`);

    // Obtener todos los documentos aprobados con fecha de vencimiento
    const documents = await base44.asServiceRole.entities.Document.filter({
      status: 'approved'
    });

    const docsWithExpiry = documents.filter(doc => doc.expiry_date);

    console.log(`Found ${docsWithExpiry.length} documents with expiry dates`);

    for (const doc of docsWithExpiry) {
      try {
        const expiryDate = new Date(doc.expiry_date);
        const daysUntilExpiry = Math.ceil((expiryDate - now) / (1000 * 60 * 60 * 24));

        // CASO 1: Documento vence en exactamente 15 días (primera advertencia)
        if (daysUntilExpiry === 15 && !doc.expiry_notification_sent) {
          console.log(`⚠️ Document ${doc.id} expires in 15 days - sending warning`);

          await base44.asServiceRole.functions.invoke('sendNotification', {
            user_email: doc.user_email,
            type: 'alert',
            title: '⚠️ Document Expiring Soon',
            message: `Your ${doc.document_type.replace(/_/g, ' ')} will expire in 15 days (${expiryDate.toLocaleDateString()}). Please upload a new document before it expires.`,
            action_url: '/pages/VerificationPending',
            channels: ['push', 'email', 'sms']
          });

          // Marcar notificación como enviada
          await base44.asServiceRole.entities.Document.update(doc.id, {
            expiry_notification_sent: true,
            last_expiry_reminder: now.toISOString()
          });

          results.warning_sent++;
        }

        // CASO 2: Documento ya venció (marcar como expirado)
        if (daysUntilExpiry < 0 && doc.status !== 'expired') {
          console.log(`❌ Document ${doc.id} is expired - marking as expired`);

          await base44.asServiceRole.entities.Document.update(doc.id, {
            status: 'expired',
            is_expired: true
          });

          // Enviar notificación inmediata
          await base44.asServiceRole.functions.invoke('sendNotification', {
            user_email: doc.user_email,
            type: 'alert',
            title: '❌ Document Expired',
            message: `Your ${doc.document_type.replace(/_/g, ' ')} has expired. Please upload a new valid document immediately to continue using the service.`,
            action_url: '/pages/VerificationPending',
            channels: ['push', 'email', 'sms']
          });

          results.expired_marked++;

          // Verificar si es conductor y suspender si tiene documentos críticos vencidos
          const user = await base44.asServiceRole.entities.User.filter({
            email: doc.user_email
          });

          if (user[0] && user[0].role === 'driver') {
            const criticalDocs = ['license_front', 'vehicle_registration', 'vehicle_insurance'];
            
            if (criticalDocs.includes(doc.document_type)) {
              // Poner conductor offline y suspendido
              const profiles = await base44.asServiceRole.entities.DriverProfile.filter({
                user_email: doc.user_email
              });

              if (profiles[0] && profiles[0].is_online) {
                await base44.asServiceRole.entities.DriverProfile.update(profiles[0].id, {
                  is_online: false
                });

                await base44.asServiceRole.entities.User.update(user[0].id, {
                  status: 'suspended'
                });

                results.drivers_suspended++;

                // Notificar suspensión
                await base44.asServiceRole.functions.invoke('sendNotification', {
                  user_email: doc.user_email,
                  type: 'alert',
                  title: '🚫 Account Suspended',
                  message: 'Your driver account has been suspended due to expired documents. Please update your documents to reactivate your account.',
                  action_url: '/pages/VerificationPending',
                  channels: ['push', 'email', 'sms']
                });
              }
            }
          }
        }

        // CASO 3: Documento vencido y recordatorio cada 3 días
        if (doc.status === 'expired' || daysUntilExpiry < 0) {
          const lastReminder = doc.last_expiry_reminder ? new Date(doc.last_expiry_reminder) : null;
          const daysSinceLastReminder = lastReminder 
            ? Math.ceil((now - lastReminder) / (1000 * 60 * 60 * 24))
            : 999; // Si no hay last reminder, enviar de todos modos

          if (daysSinceLastReminder >= 3) {
            console.log(`🔔 Sending reminder for expired document ${doc.id} (last reminder ${daysSinceLastReminder} days ago)`);

            await base44.asServiceRole.functions.invoke('sendNotification', {
              user_email: doc.user_email,
              type: 'alert',
              title: '🔔 Reminder: Document Still Expired',
              message: `Your ${doc.document_type.replace(/_/g, ' ')} is still expired. Upload a new document to restore your account.`,
              action_url: '/pages/VerificationPending',
              channels: ['push', 'email']
            });

            await base44.asServiceRole.entities.Document.update(doc.id, {
              last_expiry_reminder: now.toISOString()
            });

            results.reminders_sent++;
          }
        }

        // CASO 4: Documento vence en menos de 7 días (advertencia urgente)
        if (daysUntilExpiry > 0 && daysUntilExpiry <= 7 && doc.expiry_notification_sent) {
          const lastReminder = doc.last_expiry_reminder ? new Date(doc.last_expiry_reminder) : null;
          const hoursSinceLastReminder = lastReminder 
            ? (now - lastReminder) / (1000 * 60 * 60)
            : 999;

          // Recordatorio urgente cada 24 horas
          if (hoursSinceLastReminder >= 24) {
            console.log(`⚠️⚠️ URGENT: Document ${doc.id} expires in ${daysUntilExpiry} days`);

            await base44.asServiceRole.functions.invoke('sendNotification', {
              user_email: doc.user_email,
              type: 'alert',
              title: `⚠️ URGENT: Document Expires in ${daysUntilExpiry} Days`,
              message: `Your ${doc.document_type.replace(/_/g, ' ')} expires very soon! Upload a new document now to avoid service interruption.`,
              action_url: '/pages/VerificationPending',
              channels: ['push', 'email', 'sms']
            });

            await base44.asServiceRole.entities.Document.update(doc.id, {
              last_expiry_reminder: now.toISOString()
            });

            results.reminders_sent++;
          }
        }

      } catch (error) {
        console.error(`Error processing document ${doc.id}:`, error);
        results.errors.push({
          document_id: doc.id,
          user_email: doc.user_email,
          error: error.message
        });
      }
    }

    console.log('✅ Document expiry check completed:', results);

    return Response.json({
      success: true,
      processed_at: now.toISOString(),
      total_documents_checked: docsWithExpiry.length,
      summary: results
    });

  } catch (error) {
    console.error('Cron job error:', error);
    return Response.json({ 
      success: false,
      error: error.message 
    }, { status: 500 });
  }
});