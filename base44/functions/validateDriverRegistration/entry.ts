import { createClientFromRequest } from 'npm:@base44/sdk@0.8.38';

/**
 * VALIDATE DRIVER REGISTRATION - Valida que un conductor no esté duplicado
 * en otra empresa dentro del sistema.
 *
 * Reglas:
 * 1. Un conductor NO puede registrarse en otra compañía si ya está registrado
 *    (por email o teléfono) → debe darse de baja primero.
 * 2. Si el nombre coincide con un teléfono existente → rechazado.
 * 3. Si usa un correo y teléfono diferentes → debe verificarse con ID gubernamental.
 * 4. Si registra doble nacionalidad diferente → debe coincidir con su dirección
 *    verificada y mostrar 2 comprobantes de domicilio (luz, agua, gas, cuenta
 *    bancaria, internet). Al menos 1 debe coincidir con la dirección.
 */

function normalizeName(name) {
  if (!name) return '';
  return name.toLowerCase()
    .trim()
    .replace(/[áàäâ]/g, 'a')
    .replace(/[éèëê]/g, 'e')
    .replace(/[íìïî]/g, 'i')
    .replace(/[óòöô]/g, 'o')
    .replace(/[úùüû]/g, 'u')
    .replace(/[ñ]/g, 'n')
    .replace(/[^a-z\s]/g, '')
    .replace(/\s+/g, ' ');
}

function normalizePhone(phone) {
  if (!phone) return '';
  return phone.replace(/\D/g, '');
}

function phoneMatch(phone1, phone2) {
  const p1 = normalizePhone(phone1);
  const p2 = normalizePhone(phone2);
  if (!p1 || !p2) return false;
  // Comparar últimos 10 dígitos para ignorar códigos de país
  const short1 = p1.slice(-10);
  const short2 = p2.slice(-10);
  return short1 === short2;
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const {
      email,
      phone,
      full_name,
      nationality,
      dual_nationality,
      tenant_id,
      government_id_verified = false
    } = await req.json();

    const targetEmail = email || user.email;

    if (!targetEmail || !phone) {
      return Response.json({
        valid: false,
        error: 'Email y teléfono son requeridos'
      }, { status: 400 });
    }

    console.log('🔍 [ValidateDriverReg] Checking duplicates for:', targetEmail, phone);

    // ========================================
    // REGLA 1: Buscar conductores existentes por email en CUALQUIER compañía
    // ========================================
    const existingByEmail = await base44.asServiceRole.entities.DriverProfile.filter({
      user_email: targetEmail
    });

    for (const existing of existingByEmail) {
      // Si ya tiene un perfil activo en OTRA compañía
      if (existing.tenant_id && existing.tenant_id !== tenant_id && existing.registration_status !== 'deregistered') {
        return Response.json({
          valid: false,
          rejection_code: 'ALREADY_REGISTERED_OTHER_COMPANY',
          error: `Ya estás registrado como conductor en otra compañía. Debes darte de baja en tu compañía actual antes de registrarte en una nueva.`,
          existing_tenant_id: existing.tenant_id,
          deregistration_required: true
        }, { status: 409 });
      }
    }

    // ========================================
    // REGLA 1b: Buscar por teléfono en CUALQUIER compañía
    // ========================================
    const allDriversWithPhone = await base44.asServiceRole.entities.DriverProfile.filter({
      phone: phone
    });

    for (const existing of allDriversWithPhone) {
      if (existing.user_email !== targetEmail && existing.registration_status !== 'deregistered') {
        if (existing.tenant_id && existing.tenant_id !== tenant_id) {
          return Response.json({
            valid: false,
            rejection_code: 'PHONE_ALREADY_REGISTERED_OTHER_COMPANY',
            error: `El número de teléfono ${phone} ya está registrado como conductor en otra compañía. Debes darte de baja primero.`,
            deregistration_required: true
          }, { status: 409 });
        }
      }
    }

    // ========================================
    // REGLA 2: Si el nombre coincide con un teléfono existente → rechazado
    // ========================================
    const normalizedName = normalizeName(full_name || user.full_name);

    if (normalizedName) {
      for (const existing of allDriversWithPhone) {
        const existingName = normalizeName(existing.full_name || '');
        if (existingName && existingName === normalizedName && existing.user_email !== targetEmail) {
          return Response.json({
            valid: false,
            rejection_code: 'NAME_PHONE_MATCH_REJECTED',
            error: `El nombre y teléfono coinciden con un conductor ya registrado en el sistema. No puedes continuar.`,
          }, { status: 409 });
        }
      }
    }

    // ========================================
    // REGLA 3: Si el correo Y teléfono son diferentes a los del usuario actual
    // → requiere verificación con ID gubernamental
    // ========================================
    const emailDifferent = targetEmail !== user.email;
    const phoneDifferent = !allDriversWithPhone.some(d => d.user_email === user.email && phoneMatch(d.phone, phone));

    if (emailDifferent || phoneDifferent) {
      if (!government_id_verified) {
        return Response.json({
          valid: false,
          rejection_code: 'IDENTITY_VERIFICATION_REQUIRED',
          error: 'Estás registrándote con un correo o teléfono diferente. Debes verificar tu identidad con tu documento gubernamental de tu país antes de continuar.',
          requires_identity_verification: true,
          requires_documents: ['government_id_front', 'government_id_back']
        }, { status: 403 });
      }
    }

    // ========================================
    // REGLA 4: Doble nacionalidad diferente
    // → debe coincidir con dirección verificada
    // → debe mostrar 2 comprobantes de domicilio (luz, agua, gas, banco, internet)
    // → al menos 1 debe coincidir con la dirección registrada
    // ========================================
    if (dual_nationality && nationality && dual_nationality !== nationality) {
      // Buscar si el conductor tiene una dirección verificada
      let driverProfile = existingByEmail[0];

      if (!driverProfile || !driverProfile.address_verified) {
        return Response.json({
          valid: false,
          rejection_code: 'ADDRESS_VERIFICATION_REQUIRED',
          error: 'Para registrarte con doble nacionalidad, primero debes verificar tu dirección actual. Tu dirección debe coincidir con los comprobantes de domicilio.',
          requires_address_verification: true
        }, { status: 403 });
      }

      // Verificar que tenga 2 comprobantes de domicilio
      const hasDoc1 = driverProfile.proof_of_address_doc_1_url;
      const hasDoc2 = driverProfile.proof_of_address_doc_2_url;

      if (!hasDoc1 || !hasDoc2) {
        return Response.json({
          valid: false,
          rejection_code: 'PROOF_OF_ADDRESS_REQUIRED',
          error: 'Para registrarte con doble nacionalidad, debes subir 2 comprobantes de domicilio recientes (luz, agua, gas, cuenta bancaria o internet). Al menos uno debe coincidir con tu dirección verificada.',
          requires_proof_of_address: true,
          accepted_documents: [
            'Factura de electricidad',
            'Factura de agua',
            'Factura de gas',
            'Estado de cuenta bancario',
            'Factura de internet residencial o de negocio'
          ],
          registered_address: driverProfile.registered_address
        }, { status: 403 });
      }

      // Verificar que al menos 1 comprobante coincida con la dirección
      if (!driverProfile.proof_of_address_verified || driverProfile.proof_of_address_match_count < 1) {
        return Response.json({
          valid: false,
          rejection_code: 'PROOF_OF_ADDRESS_NO_MATCH',
          error: 'Ninguno de los comprobantes de domicilio coincide con tu dirección verificada. Al menos uno de los dos comprobantes debe coincidir con tu dirección actual.',
          requires_proof_of_address_match: true,
          registered_address: driverProfile.registered_address,
          match_count: driverProfile.proof_of_address_match_count || 0
        }, { status: 403 });
      }
    }

    // ========================================
    // VALIDACIÓN EXITOSA
    // ========================================
    console.log('✅ [ValidateDriverReg] Validation passed for:', targetEmail);

    return Response.json({
      valid: true,
      message: 'Validación exitosa. El conductor puede registrarse.',
      checks_performed: {
        email_duplicate_check: true,
        phone_duplicate_check: true,
        name_phone_match_check: normalizedName ? true : false,
        identity_verification_required: emailDifferent || phoneDifferent,
        dual_nationality_check: !!(dual_nationality && dual_nationality !== nationality)
      }
    });

  } catch (error) {
    console.error('❌ [ValidateDriverReg] Error:', error);
    return Response.json({
      valid: false,
      error: error.message || 'Validation failed'
    }, { status: 500 });
  }
});