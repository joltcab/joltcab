import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

/**
 * REPORTE MENSUAL PARA EL DEPARTAMENTO DE INGRESOS DE GEORGIA
 * Consolida, por carrier, todos los viajes completados del mes:
 * viajes, millas, tarifa bruta, impuesto estatal de transporte, cargos de
 * aeropuerto, pasajeros adicionales, costo de procesamiento y pago al carrier.
 * JoltCab no retiene comisión: solo costos reales de terceros.
 */

const toArray = (res) => (Array.isArray(res) ? res : (res && Array.isArray(res.items) ? res.items : []));
const round2 = (n) => Math.round((Number(n) || 0) * 100) / 100;

const emptyRow = () => ({
  trips: 0,
  miles: 0,
  gross_fares: 0,
  airport_charges: 0,
  extra_passenger_fees: 0,
  stripe_fees: 0,
  carrier_payout: 0,
  cash_trips: 0,
  card_trips: 0,
  wallet_trips: 0,
});

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const body = await req.json().catch(() => ({}));
    const year = Number(body.year);
    const month = Number(body.month);
    if (!Number.isInteger(year) || year < 2020 || year > 2100) {
      return Response.json({ error: 'year is required (YYYY)' }, { status: 400 });
    }
    if (!Number.isInteger(month) || month < 1 || month > 12) {
      return Response.json({ error: 'month is required (1-12)' }, { status: 400 });
    }
    const taxPerTrip = body.tax_per_trip != null ? Math.max(0, Number(body.tax_per_trip) || 0) : 0.64;

    const startDate = new Date(Date.UTC(year, month - 1, 1, 0, 0, 0, 0));
    const endDate = new Date(Date.UTC(year, month, 0, 23, 59, 59, 999));
    const startISO = startDate.toISOString();
    const endISO = endDate.toISOString();
    const inWindow = (value) => {
      if (!value) return false;
      const d = new Date(value);
      return d >= startDate && d <= endDate;
    };

    const sr = base44.asServiceRole.entities;

    // Viajes completados del periodo (por fecha de finalización o, si falta, por fecha de creación)
    const [byCompletion, byCreation, carriers] = await Promise.all([
      sr.Ride.filter({ status: 'completed', trip_completed_at: { $gte: startISO, $lte: endISO } }, '-created_date', 5000).catch(() => []),
      sr.Ride.filter({ status: 'completed', created_date: { $gte: startISO, $lte: endISO } }, '-created_date', 5000).catch(() => []),
      sr.Carrier.list('-created_date', 500).catch(() => []),
    ]);

    const merged = new Map();
    for (const ride of [...toArray(byCompletion), ...toArray(byCreation)]) {
      if (!ride || !ride.id) continue;
      merged.set(ride.id, ride);
    }
    const rides = [...merged.values()].filter((r) => {
      if (r.status !== 'completed') return false;
      const when = r.trip_completed_at || r.created_date;
      return inWindow(when);
    });

    // Ficha consolidada por carrier (incluye carriers afiliados sin viajes en el mes)
    const rows = new Map();
    const ensureRow = (id, name, extra = {}) => {
      if (!rows.has(id)) {
        rows.set(id, {
          carrier_id: id,
          carrier_name: name || 'Sin carrier asignado',
          ein: extra.ein || '',
          carrier_type: extra.carrier_type || '',
          status: extra.status || '',
          ...emptyRow(),
        });
      }
      return rows.get(id);
    };

    for (const carrier of toArray(carriers)) {
      ensureRow(carrier.id, carrier.company_name, {
        ein: carrier.ein,
        carrier_type: carrier.carrier_type,
        status: carrier.status,
      });
    }

    const unassigned = { id: 'unassigned', name: 'Sin carrier asignado' };

    for (const ride of rides) {
      const id = ride.carrier_id || unassigned.id;
      const row = ensureRow(id, ride.carrier_name || (id === unassigned.id ? unassigned.name : ''));

      const gross = Number(ride.agreed_price) || 0;
      const stripeFee = Number(ride.stripe_processing_fee) || 0;
      const payout = ride.carrier_payout != null ? Number(ride.carrier_payout) : gross - stripeFee;

      row.trips += 1;
      row.miles += Number(ride.distance_miles) || 0;
      row.gross_fares += gross;
      row.airport_charges += Number(ride.airport_charge) || 0;
      row.extra_passenger_fees += Number(ride.extra_passenger_total) || 0;
      row.stripe_fees += stripeFee;
      row.carrier_payout += payout;
      if (ride.payment_method === 'cash') row.cash_trips += 1;
      else if (ride.payment_method === 'card') row.card_trips += 1;
      else if (ride.payment_method === 'wallet') row.wallet_trips += 1;
    }

    const carrierRows = [...rows.values()]
      .map((row) => ({
        ...row,
        miles: round2(row.miles),
        gross_fares: round2(row.gross_fares),
        airport_charges: round2(row.airport_charges),
        extra_passenger_fees: round2(row.extra_passenger_fees),
        stripe_fees: round2(row.stripe_fees),
        carrier_payout: round2(row.carrier_payout),
        transport_tax: round2(row.trips * taxPerTrip),
      }))
      .sort((a, b) => b.gross_fares - a.gross_fares || a.carrier_name.localeCompare(b.carrier_name));

    const totals = carrierRows.reduce(
      (acc, row) => {
        acc.total_rides += row.trips;
        acc.total_miles += row.miles;
        acc.total_gross_fares += row.gross_fares;
        acc.total_transport_tax += row.transport_tax;
        acc.total_airport_charges += row.airport_charges;
        acc.total_extra_passenger_fees += row.extra_passenger_fees;
        acc.total_stripe_fees += row.stripe_fees;
        acc.total_carrier_payout += row.carrier_payout;
        return acc;
      },
      {
        total_rides: 0,
        total_miles: 0,
        total_gross_fares: 0,
        total_transport_tax: 0,
        total_airport_charges: 0,
        total_extra_passenger_fees: 0,
        total_stripe_fees: 0,
        total_carrier_payout: 0,
      }
    );

    const result = {
      success: true,
      report_type: 'ga_dor_monthly',
      period_year: year,
      period_month: month,
      period_start: startISO,
      period_end: endISO,
      tax_per_trip: taxPerTrip,
      carrier_count: carrierRows.filter((r) => r.trips > 0).length,
      carriers: carrierRows,
      ...Object.fromEntries(Object.entries(totals).map(([k, v]) => [k, round2(v)])),
    };

    if (body.save === false) return Response.json(result);

    const saved = await sr.MonthlyTaxReport.create({
      ...result,
      generated_by: user.email,
      notes: `Periodo ${month}/${year}. Impuesto estatal aplicado: $${taxPerTrip.toFixed(2)} por viaje completado. Comisión de plataforma: $0.00.`,
    });

    return Response.json({ ...result, saved_id: saved.id });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}