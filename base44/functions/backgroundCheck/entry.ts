import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

/**
 * BACKGROUND CHECK - Iniciar background check de conductor
 * 
 * Flujo:
 * 1. Verificar que tenga todos los documentos aprobados
 * 2. Iniciar verificación de antecedentes
 * 3. En producción: integrar con Checkr API
 * 4. Actualizar estado del conductor
 * 5. Notificar resultado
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

    // Verificar que tenga todos los documentos aprobados
    const documents = await base44.asServiceRole.entities.Document.filter({
      user_email: driver_email,
      status: 'approved'
    });

    const requiredDocs = ['license_front', 'license_back', 'vehicle_registration', 'selfie_with_id'];
    const hasAllDocs = requiredDocs.every(docType => 
      documents.some(doc => doc.document_type === docType)
    );

    if (!hasAllDocs) {
      return Response.json({ 
        error: 'Driver must have all required documents approved first',
        missing: requiredDocs.filter(dt => !documents.some(doc => doc.document_type === dt))
      }, { status: 400 });
    }

    // TODO: En producción, integrar con Checkr API
    /*
    const checkr = new Checkr(Deno.env.get("CHECKR_API_KEY"));
    
    const candidate = await checkr.candidates.create({
      email: driver_email,
      first_name: profile.first_name,
      last_name: profile.last_name,
      dob: profile.date_of_birth,
      ssn: profile.ssn, // Encriptado
      phone: profile.phone,
      zipcode: profile.zipcode
    });
    
    const backgroundCheck = await checkr.reports.create({
      candidate_id: candidate.id,
      package: 'driver_pro', // Incluye: MVR, criminal, SSN trace
    });
    
    // Guardar checkr_report_id para webhooks
    await base44.asServiceRole.entities.DriverProfile.update(profile.id, {
      checkr_report_id: backgroundCheck.id,
      background_check_status: 'pending'
    });
    */

    // Por ahora: Simulación con auto-aprobación después de delay
    await base44.asServiceRole.entities.DriverProfile.update(profile.id, {
      background_check_status: 'pending'
    });

    // Notificar al conductor que comenzó
    await base44.asServiceRole.functions.invoke('sendNotification', {
      user_email: driver_email,
      type: 'info',
      title: '⏳ Background Check Initiated',
      message: 'Your background check is in progress. This usually takes 1-2 business days.',
    });

    // Simular proceso (en producción esto vendría vía webhook de Checkr)
    setTimeout(async () => {
      try {
        // Auto-aprobar después de 5 segundos (solo para testing)
        await base44.asServiceRole.entities.DriverProfile.update(profile.id, {
          background_check_status: 'approved'
        });

        // Notificar aprobación
        await base44.asServiceRole.functions.invoke('sendNotification', {
          user_email: driver_email,
          type: 'info',
          title: '✅ Background Check Complete',
          message: 'Your background check has been completed successfully. You can now start accepting rides!',
        });

        // Actualizar verification_status a verified
        const verificationData = await base44.asServiceRole.entities.VerificationData.filter({
          user_email: driver_email
        });

        if (verificationData[0]) {
          await base44.asServiceRole.entities.VerificationData.update(verificationData[0].id, {
            verification_status: 'verified'
          });
        }

        // Enviar email de bienvenida
        await base44.asServiceRole.functions.invoke('sendEmail', {
          template_key: 'driver_approved',
          to: driver_email,
          variables: {
            driver_name: profile.user_email.split('@')[0],
            driver_url: 'https://joltcab.net/driver'
          }
        });

      } catch (error) {
        console.error('Auto-approval error:', error);
      }
    }, 5000);

    return Response.json({
      success: true,
      message: 'Background check initiated',
      status: 'pending',
      estimated_completion: '1-2 business days',
      checkr_integration: 'simulated'
    });

  } catch (error) {
    console.error('Background check error:', error);
    return Response.json({ 
      error: error.message || 'Failed to initiate background check' 
    }, { status: 500 });
  }
});