import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Download, FileSpreadsheet, Loader2 } from "lucide-react";
import GeorgiaTaxReportTable from "@/components/admin/GeorgiaTaxReportTable";
import { downloadTaxReportCsv } from "@/lib/monthlyTaxCsv";

const MONTHS = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
];

const money = (n) => `$${(Number(n) || 0).toFixed(2)}`;

function SummaryCard({ label, value }) {
  return (
    <Card>
      <CardContent className="p-4">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">{label}</p>
        <p className="text-xl font-bold text-foreground mt-1">{value}</p>
      </CardContent>
    </Card>
  );
}

export default function AdminMonthlyTaxReport() {
  const previousMonth = new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1);
  const [month, setMonth] = useState(String(previousMonth.getMonth() + 1));
  const [year, setYear] = useState(String(previousMonth.getFullYear()));
  const [taxPerTrip, setTaxPerTrip] = useState("0.64");
  const [report, setReport] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const loadHistory = async () => {
    const rows = await base44.entities.MonthlyTaxReport.filter({}, "-created_date", 24).catch(() => []);
    setHistory(rows);
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const generate = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await base44.functions.invoke("generateMonthlyTaxReport", {
        month: Number(month),
        year: Number(year),
        tax_per_trip: Number(taxPerTrip) || 0,
        save: true,
      });
      setReport(res.data);
      await loadHistory();
    } catch (e) {
      setError(e?.response?.data?.error || "No se pudo generar el reporte mensual.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
          <FileSpreadsheet className="w-6 h-6" /> Reporte mensual Georgia DOR
        </h2>
        <p className="text-sm text-muted-foreground">
          Consolida todos los carriers afiliados: viajes, tarifas, impuesto estatal de transporte y costos reales de terceros.
        </p>
      </div>

      <Card>
        <CardContent className="p-4 grid gap-4 md:grid-cols-4 items-end">
          <div className="space-y-1">
            <Label>Mes</Label>
            <Select value={month} onValueChange={setMonth}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {MONTHS.map((name, index) => (
                  <SelectItem key={name} value={String(index + 1)}>{name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label>Año</Label>
            <Input value={year} onChange={(e) => setYear(e.target.value)} inputMode="numeric" />
          </div>
          <div className="space-y-1">
            <Label>Impuesto estatal por viaje (USD)</Label>
            <Input value={taxPerTrip} onChange={(e) => setTaxPerTrip(e.target.value)} inputMode="decimal" />
          </div>
          <div className="flex gap-2">
            <Button className="flex-1 gap-2" onClick={generate} disabled={loading}>
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileSpreadsheet className="w-4 h-4" />}
              Generar
            </Button>
            <Button variant="outline" className="gap-2" onClick={() => downloadTaxReportCsv(report)} disabled={!report}>
              <Download className="w-4 h-4" /> CSV
            </Button>
          </div>
        </CardContent>
      </Card>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {report && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
            <SummaryCard label="Viajes" value={report.total_rides} />
            <SummaryCard label="Tarifa bruta" value={money(report.total_gross_fares)} />
            <SummaryCard label="Impuesto estatal" value={money(report.total_transport_tax)} />
            <SummaryCard label="Aeropuerto" value={money(report.total_airport_charges)} />
            <SummaryCard label="Stripe" value={money(report.total_stripe_fees)} />
            <SummaryCard label="Pago a carriers" value={money(report.total_carrier_payout)} />
          </div>

          <p className="text-xs text-muted-foreground">
            Periodo {MONTHS[Number(report.period_month) - 1]} {report.period_year} · {report.carrier_count} carriers con viajes ·
            impuesto aplicado {money(report.tax_per_trip)} por viaje · comisión de plataforma $0.00
          </p>

          <GeorgiaTaxReportTable rows={report.carriers} totals={report} />
        </>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Reportes guardados</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {history.length === 0 && (
            <p className="text-sm text-muted-foreground">Aún no hay reportes generados.</p>
          )}
          {history.map((item) => (
            <div key={item.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-border last:border-0 py-2">
              <div>
                <p className="text-sm font-medium text-foreground">
                  {MONTHS[(item.period_month || 1) - 1]} {item.period_year}
                </p>
                <p className="text-xs text-muted-foreground">
                  {item.total_rides || 0} viajes · impuesto {money(item.total_transport_tax)} · {item.generated_by}
                </p>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => setReport(item)}>Ver</Button>
                <Button size="sm" variant="ghost" className="gap-1" onClick={() => downloadTaxReportCsv(item)}>
                  <Download className="w-4 h-4" /> CSV
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}