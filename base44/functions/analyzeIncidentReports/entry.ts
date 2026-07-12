import { createClientFromRequest } from 'npm:@base44/sdk@0.8.38';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') {
      return Response.json({ error: 'Forbidden — platform admin only' }, { status: 403 });
    }

    const svc = base44.asServiceRole;
    const body = await req.json().catch(() => ({}));
    const { incident_id, status_filter } = body;

    // ===== 1. FETCH INCIDENT REPORTS =====
    let incidents;
    if (incident_id) {
      const incident = await svc.entities.IncidentReport.get(incident_id);
      incidents = [incident];
    } else {
      incidents = await svc.entities.IncidentReport.list('-created_date', 200);
      // Filter to unresolved unless explicitly asking for all
      if (status_filter !== 'all') {
        incidents = incidents.filter(i =>
          i.status === 'submitted' || i.status === 'under_review' || i.status === 'investigating'
        );
      }
    }

    if (!incidents || incidents.length === 0) {
      return Response.json({
        total_incidents: 0,
        auto_detected_issues: [],
        ai_analysis: 'No hay incidentes para analizar.',
        summary: { critical: 0, high: 0, medium: 0, low: 0 },
      });
    }

    // ===== 2. AUTO-DETECT ISSUES VIA CODE LOGIC =====
    const detectedIssues = [];

    for (const incident of incidents) {
      // Only deep-analyze payment-related incidents
      const isPaymentRelated =
        incident.incident_type === 'payment_dispute' ||
        (incident.description || '').toLowerCase().match(/pago|payment|duplic|duplicate|reembol|refund|tarifa|fare|gananc|earn/);

      if (!isPaymentRelated) continue;

      const evidence = { incident_id: incident.id, ride_id: incident.ride_id };

      // Fetch related ride
      let ride = null;
      if (incident.ride_id) {
        try { ride = await svc.entities.Ride.get(incident.ride_id); } catch (e) { /* not found */ }
        evidence.ride_status = ride?.status;
        evidence.agreed_price = ride?.agreed_price;
      }

      // Fetch earnings for the ride
      let earnings = [];
      if (incident.ride_id) {
        try { earnings = await svc.entities.DriverEarning.filter({ ride_id: incident.ride_id }); } catch (e) { /* none */ }
        evidence.earnings_count = earnings.length;
      }

      // Fetch transactions for the user/ride
      let rideTransactions = [];
      if (incident.user_email) {
        try {
          const userTxns = await svc.entities.Transaction.filter({ user_email: incident.user_email });
          rideTransactions = userTxns.filter(t => t.ride_id === incident.ride_id);
        } catch (e) { /* none */ }
        evidence.transactions_count = rideTransactions.length;
      }

      // --- CHECK 1: Duplicate payments (multiple completed transactions for same ride) ---
      const completedPayments = rideTransactions.filter(t => t.status === 'completed');
      if (completedPayments.length > 1) {
        const totalDup = completedPayments.reduce((s, t) => s + (t.amount || 0), 0);
        detectedIssues.push({
          incident_id: incident.id,
          incident_type: incident.incident_type,
          type: 'duplicate_payment',
          severity: 'high',
          title: `Pago duplicado detectado — ${completedPayments.length} transacciones para el viaje ${incident.ride_id?.slice(0, 8) || 'N/A'}`,
          detail: `Se encontraron ${completedPayments.length} pagos completados para el mismo viaje. Total cobrado: $${totalDup.toFixed(2)}. Se recomienda reembolsar el exceso.`,
          user_email: incident.user_email,
          ride_id: incident.ride_id,
          evidence: { transactions: completedPayments.map(t => ({ id: t.id, amount: t.amount, status: t.status, reference: t.reference })) },
        });
        continue;
      }

      // --- CHECK 2: Missing earnings (completed ride with no DriverEarning) ---
      if (ride && ride.status === 'completed' && earnings.length === 0) {
        detectedIssues.push({
          incident_id: incident.id,
          incident_type: incident.incident_type,
          type: 'missing_earnings',
          severity: 'high',
          title: `Tarifa no repartida — viaje ${incident.ride_id?.slice(0, 8)} completado sin ganancia registrada`,
          detail: `El viaje está completado pero no existe registro de DriverEarning. El conductor (${ride.driver_email || 'N/A'}) no recibió su pago. Precio acordado: $${ride.agreed_price || 0}.`,
          user_email: incident.user_email,
          ride_id: incident.ride_id,
          evidence: { ride_status: ride.status, agreed_price: ride.agreed_price, driver_email: ride.driver_email },
        });
        continue;
      }

      // --- CHECK 3: Amount discrepancy (agreed price != earning gross amount) ---
      if (ride?.agreed_price && earnings[0]?.gross_amount) {
        const diff = Math.abs(ride.agreed_price - earnings[0].gross_amount);
        if (diff > 0.01) {
          detectedIssues.push({
            incident_id: incident.id,
            incident_type: incident.incident_type,
            type: 'amount_discrepancy',
            severity: 'medium',
            title: `Discrepancia de monto — viaje ${incident.ride_id?.slice(0, 8)}`,
            detail: `El precio acordado ($${ride.agreed_price}) no coincide con el monto bruto de la ganancia ($${earnings[0].gross_amount}). Diferencia: $${diff.toFixed(2)}.`,
            user_email: incident.user_email,
            ride_id: incident.ride_id,
            evidence: { agreed_price: ride.agreed_price, gross_amount: earnings[0].gross_amount, net_amount: earnings[0].net_amount },
          });
          continue;
        }
      }

      // --- CHECK 4: Pending earnings for completed ride ---
      if (earnings[0] && earnings[0].payment_status === 'pending' && ride?.status === 'completed') {
        detectedIssues.push({
          incident_id: incident.id,
          incident_type: incident.incident_type,
          type: 'pending_payout',
          severity: 'medium',
          title: `Pago pendiente al conductor — viaje ${incident.ride_id?.slice(0, 8)}`,
          detail: `El viaje está completado pero la ganancia ($${earnings[0].total_earnings || earnings[0].net_amount}) sigue pendiente de pago desde ${earnings[0].date || 'fecha desconocida'}.`,
          user_email: incident.user_email,
          ride_id: incident.ride_id,
          evidence: { earning_id: earnings[0].id, total: earnings[0].total_earnings || earnings[0].net_amount, date: earnings[0].date },
        });
        continue;
      }

      // --- CHECK 5: Failed transaction ---
      const failedTxn = rideTransactions.find(t => t.status === 'failed');
      if (failedTxn) {
        detectedIssues.push({
          incident_id: incident.id,
          incident_type: incident.incident_type,
          type: 'failed_transaction',
          severity: 'high',
          title: `Transacción fallida — viaje ${incident.ride_id?.slice(0, 8)}`,
          detail: `La transacción de $${failedTxn.amount} para este viaje falló. Referencia: ${failedTxn.reference || 'N/A'}.`,
          user_email: incident.user_email,
          ride_id: incident.ride_id,
          evidence: { transaction_id: failedTxn.id, amount: failedTxn.amount, reference: failedTxn.reference },
        });
        continue;
      }
    }

    // ===== 3. CLAIM VERIFICATION (user complaint vs actual data) =====
    const claimVerifications = [];
    for (const incident of incidents) {
      const isPaymentRelated =
        incident.incident_type === 'payment_dispute' ||
        (incident.description || '').toLowerCase().match(/pago|payment|duplic|duplicate|reembol|refund|tarifa|fare|gananc|earn/);
      if (!isPaymentRelated) continue;

      const issuesForThisIncident = detectedIssues.filter(d => d.incident_id === incident.id);
      const claimText = (incident.description || '').toLowerCase();

      // Determine what the user is claiming
      const claimsDuplicate = /duplic|double|dos veces|2 veces|cobr.* dos|charged twice|repet/.test(claimText);
      const claimsNoPayment = /no.*pag|didn.*pay|no me pagan|sin pago|not paid|falt.*pago/.test(claimText);
      const claimsWrongAmount = /monto incorrect|wrong amount|diferente|discrepanc|no coincide|wrong price/.test(claimText);

      let verificationStatus = 'unverified';
      let verificationDetail = '';
      let claimType = 'other';

      if (claimsDuplicate) {
        claimType = 'duplicate_payment';
        const dupIssue = issuesForThisIncident.find(i => i.type === 'duplicate_payment');
        if (dupIssue) {
          verificationStatus = 'verified';
          verificationDetail = `✅ Reclamo VERIFICADO. El usuario afirma que se le cobró dos veces y los datos confirman ${dupIssue.detail}`;
        } else {
          verificationStatus = 'unverified';
          verificationDetail = `❌ Reclamo NO VERIFICADO. El usuario afirma cobro duplicado, pero no se encontraron transacciones duplicadas para este viaje.`;
        }
      } else if (claimsNoPayment) {
        claimType = 'missing_payment';
        const missingIssue = issuesForThisIncident.find(i => i.type === 'missing_earnings' || i.type === 'pending_payout');
        if (missingIssue) {
          verificationStatus = 'verified';
          verificationDetail = `✅ Reclamo VERIFICADO. El usuario/conductor reporta falta de pago y los datos confirman: ${missingIssue.detail}`;
        } else {
          verificationStatus = 'unverified';
          verificationDetail = `❌ Reclamo NO VERIFICADO. No se encontraron faltantes de pago para este viaje.`;
        }
      } else if (claimsWrongAmount) {
        claimType = 'wrong_amount';
        const discIssue = issuesForThisIncident.find(i => i.type === 'amount_discrepancy');
        if (discIssue) {
          verificationStatus = 'verified';
          verificationDetail = `✅ Reclamo VERIFICADO. El usuario reporta monto incorrecto y los datos confirman: ${discIssue.detail}`;
        } else {
          verificationStatus = 'unverified';
          verificationDetail = `❌ Reclamo NO VERIFICADO. El monto acordado coincide con el registro de ganancia.`;
        }
      } else {
        // Generic payment complaint — check if any issue was found
        if (issuesForThisIncident.length > 0) {
          verificationStatus = 'verified';
          verificationDetail = `✅ Reclamo VERIFICADO. Se detectó un problema relacionado: ${issuesForThisIncident[0].detail}`;
        } else {
          verificationStatus = 'inconclusive';
          verificationDetail = `⚠️ Reclamo INCONCLUSO. No se detectaron anomalías en los datos, pero el reclamo no especifica un problema verificable automáticamente.`;
        }
      }

      claimVerifications.push({
        incident_id: incident.id,
        user_email: incident.user_email,
        ride_id: incident.ride_id,
        claim_type: claimType,
        user_claim: incident.description,
        verification_status: verificationStatus,
        verification_detail: verificationDetail,
        supporting_issues: issuesForThisIncident,
      });
    }

    // ===== 4. AI ANALYSIS FOR PATTERN DETECTION =====
    const incidentsForAI = incidents.map(i => ({
      id: i.id,
      type: i.incident_type,
      severity: i.severity,
      status: i.status,
      description: (i.description || '').slice(0, 300),
      user_email: i.user_email,
      ride_id: i.ride_id,
      reported_against: i.reported_against,
      created_date: i.created_date,
    }));

    const detectedSummary = detectedIssues.map(d => ({
      type: d.type,
      severity: d.severity,
      title: d.title,
      ride_id: d.ride_id,
    }));

    const llmPrompt = `Eres un analista de incidencias de una plataforma de transporte (JoltCab). Analiza los siguientes reportes de incidentes y los problemas detectados automáticamente.

INCIDENTES REPORTADOS:
${JSON.stringify(incidentsForAI, null, 2)}

PROBLEMAS DETECTADOS AUTOMÁTICAMENTE:
${JSON.stringify(detectedSummary, null, 2)}

INSTRUCCIONES:
1. Identifica PATRONES: ¿Hay usuarios o conductores recurrentes en múltiples incidentes? ¿Hay un tipo de problema que se repite?
2. Para cada problema detectado, proporciona una RECOMENDACIÓN DE ACCIÓN específica.
3. Identifica si algún incidente requiere ESCALACIÓN URGENTE.
4. Resume el estado general de la plataforma en una oración.

Responde en español, formato JSON con esta estructura:
{
  "patterns": ["patrón 1", "patrón 2"],
  "recommendations": [{"issue_title": "...", "action": "...", "priority": "alta|media|baja"}],
  "escalation_needed": [{"incident_id": "...", "reason": "..."}],
  "overall_status": "resumen en una oración"
}`;

    let aiAnalysis = null;
    try {
      const llmResponse = await svc.integrations.Core.InvokeLLM({
        prompt: llmPrompt,
        response_json_schema: {
          type: "object",
          properties: {
            patterns: { type: "array", items: { type: "string" } },
            recommendations: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  issue_title: { type: "string" },
                  action: { type: "string" },
                  priority: { type: "string" }
                }
              }
            },
            escalation_needed: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  incident_id: { type: "string" },
                  reason: { type: "string" }
                }
              }
            },
            overall_status: { type: "string" }
          }
        }
      });
      aiAnalysis = llmResponse;
    } catch (e) {
      console.error('LLM analysis failed:', e);
      aiAnalysis = { error: 'AI analysis unavailable', overall_status: 'No se pudo completar el análisis con IA.' };
    }

    // ===== 4. SUMMARY =====
    const severityCount = { critical: 0, high: 0, medium: 0, low: 0 };
    for (const issue of detectedIssues) {
      severityCount[issue.severity] = (severityCount[issue.severity] || 0) + 1;
    }

    const verifiedClaims = claimVerifications.filter(c => c.verification_status === 'verified').length;
    const unverifiedClaims = claimVerifications.filter(c => c.verification_status === 'unverified').length;
    const inconclusiveClaims = claimVerifications.filter(c => c.verification_status === 'inconclusive').length;

    return Response.json({
      total_incidents: incidents.length,
      payment_incidents_analyzed: detectedIssues.length > 0 ? detectedIssues.length : incidents.filter(i => i.incident_type === 'payment_dispute').length,
      auto_detected_issues: detectedIssues,
      claim_verifications: claimVerifications,
      claim_summary: {
        verified: verifiedClaims,
        unverified: unverifiedClaims,
        inconclusive: inconclusiveClaims,
      },
      ai_analysis: aiAnalysis,
      summary: severityCount,
    });
  } catch (error) {
    console.error('analyzeIncidentReports error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});