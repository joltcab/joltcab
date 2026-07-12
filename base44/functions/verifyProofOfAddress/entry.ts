import { createClientFromRequest } from 'npm:@base44/sdk@0.8.38';

/**
 * VERIFY PROOF OF ADDRESS - Usa IA para extraer la dirección de los
 * comprobantes de domicilio y compararlos con la dirección registrada.
 *
 * Acepta: facturas de luz, agua, gas, estado de cuenta bancario, internet.
 * Requiere: al menos 1 de 2 comprobantes debe coincidir con la dirección.
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { driver_email } = await req.json();
    const targetEmail = driver_email || user.email;

    if (targetEmail !== user.email && user.role !== 'admin') {
      return Response.json({ error: 'Cannot verify proof of address for another driver' }, { status: 403 });
    }

    // Obtener el perfil del conductor
    const drivers = await base44.asServiceRole.entities.DriverProfile.filter({ user_email: targetEmail });
    if (!drivers[0]) {
      return Response.json({ error: 'Driver profile not found' }, { status: 404 });
    }

    const driver = drivers[0];

    if (!driver.address_verified || !driver.registered_address) {
      return Response.json({
        error: 'El conductor debe verificar su dirección antes de validar comprobantes de domicilio.'
      }, { status: 400 });
    }

    const doc1Url = driver.proof_of_address_doc_1_url;
    const doc2Url = driver.proof_of_address_doc_2_url;

    if (!doc1Url || !doc2Url) {
      return Response.json({
        error: 'Se requieren 2 comprobantes de domicilio para verificar.'
      }, { status: 400 });
    }

    const registeredAddress = (driver.registered_address || '').toLowerCase();
    const registeredState = (driver.registered_state || '').toLowerCase();
    const registeredCity = (driver.registered_city || '').toLowerCase();

    console.log('📍 [ProofOfAddress] Registered address:', registeredAddress);

    let matchCount = 0;
    const results = [];

    // Analizar cada comprobante con IA
    const documents = [
      { url: doc1Url, type: driver.proof_of_address_doc_1_type, label: 'doc_1' },
      { url: doc2Url, type: driver.proof_of_address_doc_2_type, label: 'doc_2' }
    ];

    for (const doc of documents) {
      if (!doc.url) continue;

      console.log(`🔍 [ProofOfAddress] Analyzing ${doc.label}...`);

      const aiResponse = await base44.asServiceRole.integrations.Core.InvokeLLM({
        prompt: `You are an address verification AI. Analyze this document image and extract the following information:

1. The full address shown on the document (street, number, city, state, postal code)
2. The type of document (electricity bill, water bill, gas bill, bank statement, internet bill)
3. The date of the document (must be recent - within last 3 months)
4. The name of the account holder on the document

Document type hint: ${doc.type || 'unknown'}

Respond with ONLY a JSON object:
{
  "document_type": "electricity" | "water" | "gas" | "bank_statement" | "internet" | "unknown",
  "extracted_address": "full address as shown on document",
  "document_date": "YYYY-MM-DD or null if not found",
  "account_holder_name": "name on the document",
  "is_recent": true/false (within last 3 months),
  "is_legitimate": true/false (appears to be a real utility/financial document, not fabricated)`,
        file_urls: [doc.url],
        response_json_schema: {
          type: "object",
          properties: {
            document_type: { type: "string" },
            extracted_address: { type: "string" },
            document_date: { type: "string" },
            account_holder_name: { type: "string" },
            is_recent: { type: "boolean" },
            is_legitimate: { type: "boolean" }
          }
        }
      });

      const extractedAddress = (aiResponse.extracted_address || '').toLowerCase();

      // Comparar dirección extraída con la dirección registrada
      let addressMatches = false;

      if (extractedAddress) {
        // Verificar si hay coincidencia en calle, ciudad o estado
        const hasStreetMatch = registeredAddress && (
          extractedAddress.includes(registeredAddress.split(',')[0].toLowerCase()) ||
          registeredAddress.includes(extractedAddress.split(',')[0].toLowerCase())
        );
        const hasCityMatch = registeredCity && extractedAddress.includes(registeredCity);
        const hasStateMatch = registeredState && extractedAddress.includes(registeredState);

        // Coincide si la calle coincide, o si ciudad Y estado coinciden
        addressMatches = hasStreetMatch || (hasCityMatch && hasStateMatch);
      }

      if (addressMatches) {
        matchCount++;
      }

      results.push({
        doc_label: doc.label,
        doc_type: doc.type,
        extracted_address: aiResponse.extracted_address,
        document_date: aiResponse.document_date,
        account_holder_name: aiResponse.account_holder_name,
        is_recent: aiResponse.is_recent,
        is_legitimate: aiResponse.is_legitimate,
        address_matches_registered: addressMatches
      });

      console.log(`📋 [ProofOfAddress] ${doc.label}: matches=${addressMatches}, recent=${aiResponse.is_recent}`);
    }

    const verified = matchCount >= 1;

    // Actualizar el perfil del conductor
    await base44.asServiceRole.entities.DriverProfile.update(driver.id, {
      proof_of_address_verified: verified,
      proof_of_address_match_count: matchCount
    });

    return Response.json({
      success: true,
      verified: verified,
      match_count: matchCount,
      required_matches: 1,
      registered_address: driver.registered_address,
      results: results,
      message: verified
        ? `Verificación exitosa. ${matchCount} de 2 comprobantes coinciden con tu dirección registrada.`
        : 'Ninguno de los comprobantes coincide con tu dirección registrada. Al menos uno debe coincidir.'
    });

  } catch (error) {
    console.error('❌ [ProofOfAddress] Error:', error);
    return Response.json({ error: error.message || 'Failed to verify proof of address' }, { status: 500 });
  }
});