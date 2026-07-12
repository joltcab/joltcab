import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();

    // Find the representative
    const reps = await base44.asServiceRole.entities.PlatformRep.filter({ user_email: user.email });
    if (!reps || reps.length === 0) {
      return Response.json({ error: 'No estás registrado como representante' }, { status: 400 });
    }
    const rep = reps[0];

    // Check if already verified or under review
    if (rep.verification_status === 'approved') {
      return Response.json({ error: 'Ya estás verificado' }, { status: 400 });
    }
    if (rep.verification_status === 'pending' || rep.verification_status === 'under_review') {
      return Response.json({ error: 'Tu verificación está en proceso' }, { status: 400 });
    }

    // Validate required fields
    const required = [
      'government_id_type', 'government_id_front_url', 'proof_of_address_url',
      'bank_account_holder', 'bank_routing_number', 'bank_account_number',
      'reference_1_name', 'reference_1_phone', 'reference_2_name', 'reference_2_phone'
    ];
    for (const field of required) {
      if (!body[field]) {
        return Response.json({ error: `Falta el campo obligatorio: ${field}` }, { status: 400 });
      }
    }

    if (!body.background_check_consent || !body.terms_agreement) {
      return Response.json({ error: 'Debes dar tu consentimiento para verificación de antecedentes y aceptar los términos' }, { status: 400 });
    }

    // Build verification data
    const verificationData = {
      rep_id: rep.id,
      rep_email: user.email,
      rep_code: rep.rep_code,
      full_name: body.full_name || rep.full_name,
      government_id_type: body.government_id_type,
      government_id_front_url: body.government_id_front_url,
      government_id_back_url: body.government_id_back_url || '',
      government_id_number: body.government_id_number || '',
      proof_of_address_url: body.proof_of_address_url,
      address: body.address || '',
      tax_id_type: body.tax_id_type || 'other',
      tax_id_number: body.tax_id_number || '',
      tax_document_url: body.tax_document_url || '',
      bank_account_holder: body.bank_account_holder,
      bank_routing_number: body.bank_routing_number,
      bank_account_number: body.bank_account_number,
      bank_verification_url: body.bank_verification_url || '',
      reference_1_name: body.reference_1_name,
      reference_1_phone: body.reference_1_phone,
      reference_1_email: body.reference_1_email || '',
      reference_1_relationship: body.reference_1_relationship || '',
      reference_2_name: body.reference_2_name,
      reference_2_phone: body.reference_2_phone,
      reference_2_email: body.reference_2_email || '',
      reference_2_relationship: body.reference_2_relationship || '',
      background_check_consent: true,
      terms_agreement: true,
      status: 'pending',
      submitted_date: new Date().toISOString(),
      rejection_reason: '',
      notes: ''
    };

    // Check for existing verification record (resubmission after rejection)
    const existing = await base44.asServiceRole.entities.RepVerification.filter({ rep_email: user.email });
    let verification;
    if (existing && existing.length > 0) {
      verification = await base44.asServiceRole.entities.RepVerification.update(existing[0].id, verificationData);
    } else {
      verification = await base44.asServiceRole.entities.RepVerification.create(verificationData);
    }

    // Update PlatformRep status
    await base44.asServiceRole.entities.PlatformRep.update(rep.id, {
      status: 'pending',
      verification_status: 'pending',
      verification_submitted_date: new Date().toISOString(),
      verification_rejection_reason: ''
    });

    return Response.json({
      success: true,
      verification_id: verification.id,
      message: 'Verificación enviada. Un administrador revisará tu solicitud.'
    });
  } catch (error) {
    console.error('submitRepVerification error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});