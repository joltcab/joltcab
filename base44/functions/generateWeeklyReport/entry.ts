import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

/**
 * WEEKLY REPORT
 * Summarizes resolved incidents, ride volume and payment problems for the last 7 days.
 * Saves the report to the admin panel (WeeklyReport) and emails every admin.
 * Triggered by a weekly scheduled workflow (Mondays 9:00 AM) or callable from the admin panel.
 */

const toArray = (res) => Array.isArray(res) ? res : (res && Array.isArray(res.items) ? res.items : []);

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const body = await req.json().catch(() => ({}));
    const dryRun = body.dry_run === true;

    const endDate = body.end_date ? new Date(body.end_date) : new Date();
    endDate.setHours(23, 59, 59, 999);
    const startDate = new Date(endDate);
    startDate.setDate(startDate.getDate() - 6);
    startDate.setHours(0, 0, 0, 0);
    const startISO = startDate.toISOString();
    const endISO = endDate.toISOString();
    const inWindow = (d) => { if (!d) return false; const x = new Date(d); return x >= startDate && x <= endDate; };

    const sr = base44.asServiceRole.entities;

    // --- Rides ---
    const rides = toArray(await sr.Ride.filter({ created_date: { $gte: startISO } }, '-created_date', 5000).catch(() => []));
    const weekRides = rides.filter((r) => inWindow(r.created_date));

    const byStatus = { requested: 0, negotiating: 0, accepted: 0, in_progress: 0, completed: 0, cancelled: 0, emergency: 0 };
    const paymentMethod = { cash: 0, card: 0, wallet: 0 };
    let revenue = 0;
    for (const r of weekRides) {
      if (byStatus[r.status] != null) byStatus[r.status] += 1;
      if (r.status === 'completed') revenue += (r.agreed_price || 0);
      if (r.payment_method && paymentMethod[r.payment_method] != null) paymentMethod[r.payment_method] += 1;
    }
    const totalRides = weekRides.length;
    const completedRides = byStatus.completed;
    const cancelledRides = byStatus.cancelled;

    // --- Incidents ---
    const incidents = toArray(await sr.IncidentReport.list('-updated_date', 5000).catch(() => []));
    const resolvedIncidents = incidents.filter((i) => (i.status === 'resolved' || i.status === 'dismissed') && inWindow(i.updated_date));
    const dismissedIncidents = resolvedIncidents.filter((i) => i.status === 'dismissed');
    const openIncidents = incidents.filter((i) => ['submitted', 'under_review', 'investigating', 'escalated'].includes(i.status));
    const incidentsByType = {};
    resolvedIncidents.forEach((i) => { const t = i.incident_type || 'other'; incidentsByType[t] = (incidentsByType[t] || 0) + 1; });
    const paymentDisputes = incidents.filter((i) => i.incident_type === 'payment_dispute' && inWindow(i.created_date)).length;

    // --- Payment problems ---
    const transactions = toArray(await sr.Transaction.list('-created_date', 5000).catch(() => []));
    const failedTx = transactions.filter((t) => t.status === 'failed' && inWindow(t.created_date));
    const refundedTx = transactions.filter((t) => t.status === 'refunded' && inWindow(t.created_date));
    const paymentIssues = failedTx.length + paymentDisputes;

    const details = {
      rides: {
        total: totalRides,
        completed: completedRides,
        cancelled: cancelledRides,
        in_progress: byStatus.in_progress,
        revenue,
        by_status: byStatus,
        payment_method: paymentMethod
      },
      incidents: {
        resolved: resolvedIncidents.length,
        dismissed: dismissedIncidents.length,
        open: openIncidents.length,
        by_type: incidentsByType,
        payment_disputes: paymentDisputes
      },
      payments: {
        failed: failedTx.length,
        refunded: refundedTx.length,
        disputes: paymentDisputes,
        failed_list: failedTx.slice(0, 10).map((t) => ({ user_email: t.user_email, amount: t.amount, type: t.type, date: t.created_date }))
      }
    };

    const fmt = (n) => Number(n || 0).toFixed(2);
    const dateLabel = `${startDate.toLocaleDateString('es-ES')} - ${endDate.toLocaleDateString('es-ES')}`;
    const summary = `Del ${dateLabel}: ${totalRides} viajes (${completedRides} completados, ${cancelledRides} cancelados) con ingresos de $${fmt(revenue)}. Se resolvieron ${resolvedIncidents.length} incidentes y quedan ${openIncidents.length} abiertos. Se detectaron ${paymentIssues} problemas de pago (${failedTx.length} transacciones fallidas, ${paymentDisputes} disputas).`;

    if (dryRun) {
      return Response.json({ success: true, dry_run: true, period: { start: startISO, end: endISO }, summary, details });
    }

    // Save to the admin panel
    const record = await sr.WeeklyReport.create({
      period_start: startISO,
      period_end: endISO,
      generated_by: user.email,
      total_rides: totalRides,
      completed_rides: completedRides,
      cancelled_rides: cancelledRides,
      revenue,
      resolved_incidents: resolvedIncidents.length,
      open_incidents: openIncidents.length,
      payment_issues: paymentIssues,
      summary,
      details,
      emailed_to: 0
    });

    // Notify admins by email
    const admins = toArray(await base44.asServiceRole.entities.User.filter({ role: 'admin' }).catch(() => []));
    const rows = (label, value) => `<tr><td style="padding:6px 0;color:#555;">${label}</td><td style="padding:6px 0;font-weight:bold;text-align:right;">${value}</td></tr>`;
    const html = `
      <div style="font-family:Arial,Helvetica,sans-serif;max-width:640px;margin:0 auto;color:#000;">
        <div style="background:#ffcc00;padding:20px 24px;border-radius:8px 8px 0 0;">
          <h1 style="margin:0;font-size:22px;color:#0a0a0a;">JoltCab — Reporte Semanal</h1>
          <p style="margin:4px 0 0;color:#0a0a0a;">${dateLabel}</p>
        </div>
        <div style="background:#fff;padding:24px;border:1px solid #e5e7eb;border-top:none;border-radius:0 0 8px 8px;">
          <h2 style="margin-top:0;font-size:17px;">Volumen de viajes</h2>
          <table style="width:100%;border-collapse:collapse;font-size:14px;">
            ${rows('Viajes totales', totalRides)}
            ${rows('Completados', completedRides)}
            ${rows('Cancelados', cancelledRides)}
            ${rows('Ingresos', '$' + fmt(revenue))}
          </table>
          <h2 style="font-size:17px;margin-top:22px;">Incidentes</h2>
          <table style="width:100%;border-collapse:collapse;font-size:14px;">
            ${rows('Resueltos en el período', resolvedIncidents.length)}
            ${rows('Aún abiertos', openIncidents.length)}
          </table>
          <h2 style="font-size:17px;margin-top:22px;">Problemas de pago</h2>
          <table style="width:100%;border-collapse:collapse;font-size:14px;">
            ${rows('Transacciones fallidas', failedTx.length)}
            ${rows('Disputas de pago', paymentDisputes)}
            ${rows('Reembolsos', refundedTx.length)}
          </table>
          <p style="margin-top:24px;font-size:13px;color:#6b7280;">Generado automáticamente. Abre el panel de administración para el detalle completo.</p>
        </div>
      </div>`;

    let emailed = 0;
    await Promise.allSettled(admins.filter((a) => a.email).map(async (a) => {
      try {
        await base44.asServiceRole.integrations.Core.SendEmail({
          to: a.email,
          subject: `JoltCab — Reporte semanal ${dateLabel}`,
          body: html,
          from_name: 'JoltCab Reportes',
          category: 'transactional'
        });
        emailed += 1;
      } catch (e) { /* count only successful sends */ }
    }));

    if (emailed > 0 && record && record.id) {
      await sr.WeeklyReport.update(record.id, { emailed_to: emailed }).catch(() => {});
    }

    return Response.json({ success: true, report_id: record && record.id, period: { start: startISO, end: endISO }, summary, details, emailed });
  } catch (error) {
    return Response.json({ success: false, error: error.message }, { status: 500 });
  }
}