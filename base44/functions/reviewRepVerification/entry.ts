import { createClientFromRequest } from 'npm:@base44/sdk@0.8.38';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden — admin only' }, { status: 403 });

    const body = await req.json();
    const { verification_id, action, rejection_reason, notes } = body;

    if (!verification_id || !action || !['approve', 'reject', 'start_review'].includes(action)) {
      return Response.json({ error: 'Parámetros inválidos: verification_id y action (approve|reject) requeridos' }, { status: 400 });
    }

    // Fetch the verification record
    const verification = await base44.asServiceRole.entities.RepVerification.get(verification_id);
    if (!verification) {
      return Response.json({ error: 'Verificación no encontrada' }, { status: 404 });
    }

    const now = new Date().toISOString();

    // Mark as under review (no final decision yet)
    if (action === 'start_review') {
      await base44.asServiceRole.entities.RepVerification.update(verification_id, {
        status: 'under_review',
        reviewer_email: user.email
      });
      return Response.json({ success: true, message: 'Verificación marcada como en revisión.' });
    }

    if (action === 'approve') {
      // Update verification record
      await base44.asServiceRole.entities.RepVerification.update(verification_id, {
        status: 'approved',
        reviewed_date: now,
        reviewer_email: user.email,
        notes: notes || ''
      });

      // Update PlatformRep: activate and mark verified
      const reps = await base44.asServiceRole.entities.PlatformRep.filter({ user_email: verification.rep_email });
      if (reps && reps.length > 0) {
        await base44.asServiceRole.entities.PlatformRep.update(reps[0].id, {
          status: 'active',
          verification_status: 'approved',
          verification_approved_date: now,
          verification_rejection_reason: '',
          bank_account_holder: verification.bank_account_holder,
          bank_routing_number: verification.bank_routing_number,
          bank_account_number: verification.bank_account_number
        });
      }

      // Activate pending referrals from this rep
      const referrals = await base44.asServiceRole.entities.PlatformReferral.filter({ rep_email: verification.rep_email, status: 'pending' });
      if (referrals && referrals.length > 0) {
        for (const ref of referrals) {
          await base44.asServiceRole.entities.PlatformReferral.update(ref.id, {
            status: 'active',
            qualified_date: now
          });
        }
      }

      // Notify rep via email
      try {
        await base44.asServiceRole.integrations.Core.SendEmail({
          to: verification.rep_email,
          subject: 'Verificación aprobada - JoltCab',
          body: `Hola ${verification.full_name},\n\n¡Tu verificación como representante ha sido aprobada! Ya puedes generar comisiones con tu código ${verification.rep_code}.\n\nIngresa a tu panel para comenzar.\n\nSaludos,\nEquipo JoltCab`
        });
      } catch (emailErr) {
        console.error('Error sending approval email:', emailErr);
      }

      return Response.json({
        success: true,
        message: 'Verificación aprobada. El representante ha sido activado y notificado.'
      });
    } else {
      // Reject
      if (!rejection_reason) {
        return Response.json({ error: 'Debes proporcionar un motivo de rechazo' }, { status: 400 });
      }

      await base44.asServiceRole.entities.RepVerification.update(verification_id, {
        status: 'rejected',
        reviewed_date: now,
        reviewer_email: user.email,
        rejection_reason,
        notes: notes || ''
      });

      // Update PlatformRep
      const reps = await base44.asServiceRole.entities.PlatformRep.filter({ user_email: verification.rep_email });
      if (reps && reps.length > 0) {
        await base44.asServiceRole.entities.PlatformRep.update(reps[0].id, {
          status: 'pending_verification',
          verification_status: 'rejected',
          verification_rejection_reason: rejection_reason
        });
      }

      // Notify rep via email
      try {
        await base44.asServiceRole.integrations.Core.SendEmail({
          to: verification.rep_email,
          subject: 'Verificación rechazada - JoltCab',
          body: `Hola ${verification.full_name},\n\nTu verificación como representante fue rechazada.\n\nMotivo: ${rejection_reason}\n\nPuedes corregir tu información y volver a enviarla desde tu panel.\n\nSaludos,\nEquipo JoltCab`
        });
      } catch (emailErr) {
        console.error('Error sending rejection email:', emailErr);
      }

      return Response.json({
        success: true,
        message: 'Verificación rechazada. El representante ha sido notificado.'
      });
    }
  } catch (error) {
    console.error('reviewRepVerification error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});