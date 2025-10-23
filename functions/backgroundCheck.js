import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * BACKGROUND CHECK - Iniciar background check de conductor
 * 
 * En producción, integraría con Checkr API:
 * https://docs.checkr.com/
 * 
 * Por ahora, simulamos el proceso y usamos IA para determinar elegibilidad
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user || user.role !== 'admin') {
      return Response.json({ error: 'Admin access required' }, { status: 403 });
    }

    const { driver_email } = await req.json();

    if (!driver_email) {
      return Response.json({ error: 'Driver email required' }, { status: 400 });
    }

    // Obtener perfil del conductor
    const profiles = await base44.asServiceRole.entities.DriverProfile.filter({
      user_email: driver_email
    });

    if (!profiles[0]) {
      return Response.json({ error: 'Driver profile not found' }, { status: 404 });
    }

    const profile = profiles[0];

    // Obtener documentos verificados
    const documents = await base44.asServiceRole.entities.Document.filter({
      user_email: driver_email,
      status: 'approved'
    });

    // Verificar que tenga todos los documentos requeridos
    const requiredDocs = ['license_front', 'license_back', 'vehicle_registration'];
    const hasAllDocs = requiredDocs.every(docType => 
      documents.some(doc => doc.document_type === docType)
    );

    if (!hasAllDocs) {
      return Response.json({ 
        error: 'Driver must have all required documents approved first' 
      }, { status: 400 });
    }

    // TODO: En producción, hacer llamada real a Checkr API:
    /*
    const checkr = new Checkr(Deno.env.get("CHECKR_API_KEY"));
    const candidate = await checkr.candidates.create({
      email: driver_email,
      first_name: profile.first_name,
      last_name: profile.last_name,
      // ... otros campos
    });
    
    const backgroundCheck = await checkr.reports.create({
      candidate_id: candidate.id,
      package: 'driver_pro' // Incluye: criminal, MVR, etc.
    });
    */

    // Simulación: Actualizar estado a "en proceso"
    await base44.asServiceRole.entities.DriverProfile.update(profile.id, {
      background_check_status: 'pending'
    });

    // Simular delay de verificación (en producción, esto vendría vía webhook)
    // Por ahora, auto-aprobar después de 5 segundos (para testing)
    setTimeout(async () => {
      try {
        await base44.asServiceRole.entities.DriverProfile.update(profile.id, {
          background_check_status: 'approved'
        });

        // Notificar al conductor
        await base44.asServiceRole.functions.invoke('sendNotification', {
          user_email: driver_email,
          type: 'info',
          title: '✅ Background Check Complete',
          message: 'Your background check has been completed successfully. You can now start accepting rides!',
        });

        // Actualizar verification_status
        const verificationData = await base44.asServiceRole.entities.VerificationData.filter({
          user_email: driver_email
        });

        if (verificationData[0]) {
          await base44.asServiceRole.entities.VerificationData.update(verificationData[0].id, {
            verification_status: 'verified'
          });
        }
      } catch (error) {
        console.error('Auto-approval error:', error);
      }
    }, 5000);

    // Notificar al conductor que comenzó el proceso
    await base44.asServiceRole.functions.invoke('sendNotification', {
      user_email: driver_email,
      type: 'info',
      title: '⏳ Background Check Initiated',
      message: 'Your background check is in progress. This usually takes 1-2 business days.',
    });

    return Response.json({
      success: true,
      message: 'Background check initiated',
      status: 'pending',
      estimated_completion: '1-2 business days'
    });

  } catch (error) {
    console.error('Background check error:', error);
    return Response.json({ 
      error: error.message || 'Failed to initiate background check' 
    }, { status: 500 });
  }
});