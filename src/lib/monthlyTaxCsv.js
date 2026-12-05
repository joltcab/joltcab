const HEADERS = [
  "Periodo",
  "Carrier",
  "EIN",
  "Tipo de carrier",
  "Estado",
  "Viajes",
  "Millas",
  "Tarifa bruta",
  "Impuesto estatal de transporte",
  "Cargos de aeropuerto",
  "Pasajeros adicionales",
  "Procesamiento Stripe",
  "Pago al carrier",
  "Viajes en efectivo",
  "Viajes con tarjeta",
  "Viajes con billetera",
];

const money = (n) => (Number(n) || 0).toFixed(2);
const esc = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`;

export function buildTaxReportCsv(report) {
  if (!report) return "";
  const period = `${String(report.period_month).padStart(2, "0")}/${report.period_year}`;

  const lines = [HEADERS.map(esc).join(",")];

  for (const row of report.carriers || []) {
    lines.push(
      [
        period,
        row.carrier_name,
        row.ein,
        row.carrier_type,
        row.status,
        row.trips,
        money(row.miles),
        money(row.gross_fares),
        money(row.transport_tax),
        money(row.airport_charges),
        money(row.extra_passenger_fees),
        money(row.stripe_fees),
        money(row.carrier_payout),
        row.cash_trips,
        row.card_trips,
        row.wallet_trips,
      ]
        .map(esc)
        .join(",")
    );
  }

  lines.push(
    [
      period,
      "TOTAL CONSOLIDADO",
      "",
      "",
      "",
      report.total_rides,
      money(report.total_miles),
      money(report.total_gross_fares),
      money(report.total_transport_tax),
      money(report.total_airport_charges),
      money(report.total_extra_passenger_fees),
      money(report.total_stripe_fees),
      money(report.total_carrier_payout),
      "",
      "",
      "",
    ]
      .map(esc)
      .join(",")
  );

  return lines.join("\n");
}

export function downloadTaxReportCsv(report) {
  const csv = buildTaxReportCsv(report);
  if (!csv) return;
  const blob = new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `joltcab-reporte-ga-${report.period_year}-${String(report.period_month).padStart(2, "0")}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}