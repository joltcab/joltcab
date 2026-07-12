import { createClientFromRequest } from 'npm:@base44/sdk@0.8.38';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const {
      document_url,
      id_type,
      user_email,
      person_name,
      person_type,
      check_type
    } = await req.json();

    if (!document_url || !id_type || !user_email || !check_type) {
      return Response.json({
        error: 'Faltan parámetros: document_url, id_type, user_email, check_type'
      }, { status: 400 });
    }

    const idTypeLabels = {
      passport: 'pasaporte',
      driver_license: 'licencia de conducir',
      national_id: 'credencial de elector / ID nacional'
    };

    const today = new Date().toISOString().split('T')[0];
    const docLabel = idTypeLabels[id_type] || id_type;

    // ── Step 1: Verify government ID with AI vision ──
    const idPrompt = `Analyze this government-issued identification document. It should be a ${docLabel}.

VERIFY THE FOLLOWING:
1. Is this a genuine, government-issued document (not a fake, photocopy, screenshot, or digital creation)?
2. What country and state/region issued it?
3. Is it currently valid? Check expiration date vs today (${today}).
4. Are there signs of tampering, alteration, photoshop, or forgery?
5. Is the photo visible and clear?
6. Are security features present (holograms, watermarks, microprint, UV elements)?
7. Is the text readable and consistent?
8. Does the document type match what was expected (${docLabel})?

EXTRACT ALL VISIBLE DATA:
- Full name (exactly as shown)
- Document/ID number
- Date of birth (YYYY-MM-DD)
- Expiration date (YYYY-MM-DD)
- Issue date (YYYY-MM-DD if visible)
- Issuing country
- Nationality

Respond ONLY with JSON:`;

    const idSchema = {
      type: "object",
      properties: {
        is_government_issued: { type: "boolean" },
        is_expired: { type: "boolean" },
        is_tampered: { type: "boolean" },
        is_genuine: { type: "boolean" },
        document_type_matches: { type: "boolean" },
        confidence_score: { type: "number" },
        extracted_data: {
          type: "object",
          properties: {
            full_name: { type: "string" },
            document_number: { type: "string" },
            date_of_birth: { type: "string" },
            expiration_date: { type: "string" },
            issue_date: { type: "string" },
            issuing_country: { type: "string" },
            nationality: { type: "string" }
          }
        },
        issues: { type: "array", items: { type: "string" } },
        recommendation: { type: "string" },
        reasoning: { type: "string" }
      }
    };

    const idResult = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt: idPrompt,
      file_urls: [document_url],
      response_json_schema: idSchema
    });

    const idApproved = idResult.is_genuine &&
                       idResult.is_government_issued &&
                       !idResult.is_expired &&
                       !idResult.is_tampered &&
                       (idResult.confidence_score || 0) > 0.75;

    // ── Step 2: Background check (only for driver/rep with full check) ──
    let backgroundResult = null;
    if (check_type === 'full_background_check' && idApproved && person_name) {
      const bgPrompt = `Perform a preliminary public records screening for: ${person_name}

Search for any publicly available criminal records, court cases, arrest records, sex offender registry, or legal issues associated with this person.

Respond ONLY with JSON:`;

      const bgSchema = {
        type: "object",
        properties: {
          records_found: { type: "boolean" },
          summary: { type: "string" },
          risk_level: { type: "string" },
          details: { type: "array", items: { type: "string" } },
          recommendation: { type: "string" },
          confidence: { type: "number" }
        }
      };

      try {
        backgroundResult = await base44.asServiceRole.integrations.Core.InvokeLLM({
          prompt: bgPrompt,
          add_context_from_internet: true,
          model: 'gemini_3_flash',
          response_json_schema: bgSchema
        });
      } catch (bgErr) {
        console.error('Background check screening error:', bgErr);
        backgroundResult = {
          records_found: false,
          risk_level: 'unknown',
          summary: 'No se pudo completar la verificación de antecedentes en este momento.',
          details: [],
          recommendation: 'manual_review',
          confidence: 0,
          error: true
        };
      }
    }

    // ── Step 3: Update entities ──
    const verificationStatus = idApproved ? 'verified' : 'rejected';

    // Update or create VerificationData
    const existingVD = await base44.asServiceRole.entities.VerificationData.filter({ user_email });
    if (existingVD && existingVD.length > 0) {
      await base44.asServiceRole.entities.VerificationData.update(existingVD[0].id, {
        verification_status: verificationStatus,
        selfie_verified: idApproved
      });
    } else {
      await base44.asServiceRole.entities.VerificationData.create({
        user_email,
        verification_status: verificationStatus,
        selfie_verified: idApproved
      });
    }

    // Update DriverProfile if driver
    if (person_type === 'driver') {
      const drivers = await base44.asServiceRole.entities.DriverProfile.filter({ user_email });
      if (drivers && drivers.length > 0) {
        let bgStatus = 'pending';
        if (backgroundResult) {
          if (backgroundResult.risk_level === 'low') bgStatus = 'approved';
          else if (backgroundResult.risk_level === 'high') bgStatus = 'rejected';
        }
        await base44.asServiceRole.entities.DriverProfile.update(drivers[0].id, {
          background_check_status: bgStatus
        });
      }
    }

    // Reps: do NOT auto-approve — admin must manually review via RepVerificationReview
    // The verification result is returned for the admin to make the final decision

    return Response.json({
      success: true,
      id_verification: {
        is_genuine: idResult.is_genuine,
        is_government_issued: idResult.is_government_issued,
        is_expired: idResult.is_expired,
        is_tampered: idResult.is_tampered,
        document_type_matches: idResult.document_type_matches,
        confidence: idResult.confidence_score,
        recommendation: idResult.recommendation,
        reasoning: idResult.reasoning,
        issues: idResult.issues || [],
        extracted_data: idResult.extracted_data
      },
      background_check: backgroundResult ? {
        records_found: backgroundResult.records_found,
        risk_level: backgroundResult.risk_level,
        summary: backgroundResult.summary,
        details: backgroundResult.details || [],
        recommendation: backgroundResult.recommendation,
        confidence: backgroundResult.confidence,
        disclaimer: 'Esta es una verificación preliminar basada en registros públicos. NO constituye una verificación oficial de antecedentes penales. Se recomienda integrar un servicio especializado (Checkr, Sterling) para verificaciones oficiales.'
      } : null,
      overall_status: idApproved ? 'verified' : 'rejected',
      entities_updated: true
    });

  } catch (error) {
    console.error('runVerificationCheck error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});