import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft, Loader2, RefreshCw, Car, ShieldAlert, CreditCard,
  DollarSign, CheckCircle2, Clock, FileText
} from "lucide-react";
import { format } from "date-fns";

function Metric({ icon: Icon, label, value, tone = "text-primary" }) {
  return (
    <Card>
      <CardContent className="p-4 flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
          <Icon className={`w-5 h-5 ${tone}`} />
        </div>
        <div>
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className="text-xl font-bold text-foreground">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}

export default function WeeklyReports() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const queryClient = useQueryClient();

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {}).finally(() => setAuthLoading(false));
  }, []);

  const { data: reports = [], isLoading } = useQuery({
    queryKey: ["weeklyReports"],
    queryFn: () => base44.entities.WeeklyReport.list("-created_date", 30),
    enabled: user?.role === "admin",
  });

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      await base44.functions.invoke("generateWeeklyReport", {});
      await queryClient.invalidateQueries({ queryKey: ["weeklyReports"] });
    } finally {
      setGenerating(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }
  if (!user || user.role !== "admin") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-6">
        <Card><CardContent className="p-8 text-center text-muted-foreground">Acceso restringido a administradores.</CardContent></Card>
      </div>
    );
  }

  const latest = reports[0];
  const fmtMoney = (n) => `$${Number(n || 0).toFixed(2)}`;
  const fmtDate = (d) => (d ? format(new Date(d), "dd/MM/yyyy") : "—");

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b border-border bg-card">
        <div className="max-w-7xl mx-auto px-6 py-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link to="/ReportsDashboard" className="text-muted-foreground hover:text-foreground">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div className="w-12 h-12 bg-primary/15 rounded-xl flex items-center justify-center">
              <FileText className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-foreground">Reportes Semanales</h1>
              <p className="text-sm text-muted-foreground mt-0.5">Incidentes resueltos, volumen de viajes y problemas de pagos</p>
            </div>
          </div>
          <Button onClick={handleGenerate} disabled={generating}>
            {generating ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <RefreshCw className="w-4 h-4 mr-2" />}
            Generar ahora
          </Button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        {isLoading ? (
          <Card>
            <CardContent className="p-16 flex items-center justify-center gap-3">
              <Loader2 className="w-8 h-8 text-primary animate-spin" />
              <span className="text-sm text-muted-foreground">Cargando reportes…</span>
            </CardContent>
          </Card>
        ) : !latest ? (
          <Card>
            <CardContent className="p-12 text-center text-muted-foreground">
              Aún no hay reportes. El primero se generará automáticamente el próximo lunes, o pulsa "Generar ahora".
            </CardContent>
          </Card>
        ) : (
          <>
            <div>
              <div className="flex items-center gap-3 mb-3 flex-wrap">
                <h2 className="text-lg font-semibold text-foreground">Último reporte</h2>
                <Badge variant="secondary">{fmtDate(latest.period_start)} – {fmtDate(latest.period_end)}</Badge>
                {latest.emailed_to > 0 && (
                  <Badge className="bg-green-500/15 text-green-600">Enviado a {latest.emailed_to} admins</Badge>
                )}
              </div>
              <p className="text-sm text-muted-foreground mb-4">{latest.summary}</p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Metric icon={Car} label="Viajes totales" value={latest.total_rides || 0} />
                <Metric icon={CheckCircle2} label="Completados" value={latest.completed_rides || 0} tone="text-green-600" />
                <Metric icon={DollarSign} label="Ingresos" value={fmtMoney(latest.revenue)} tone="text-green-600" />
                <Metric icon={ShieldAlert} label="Incidentes resueltos" value={latest.resolved_incidents || 0} />
                <Metric icon={Clock} label="Incidentes abiertos" value={latest.open_incidents || 0} tone="text-amber-600" />
                <Metric icon={CreditCard} label="Problemas de pago" value={latest.payment_issues || 0} tone="text-red-600" />
                <Metric icon={Car} label="Cancelados" value={latest.cancelled_rides || 0} tone="text-red-600" />
              </div>
            </div>

            {latest.details?.payments?.failed_list?.length > 0 && (
              <Card>
                <CardContent className="p-6">
                  <h3 className="font-semibold mb-3 flex items-center gap-2">
                    <CreditCard className="w-4 h-4 text-red-600" /> Problemas de pago detectados
                  </h3>
                  <div className="divide-y divide-border">
                    {latest.details.payments.failed_list.map((p, i) => (
                      <div key={i} className="py-2 flex items-center justify-between gap-3 text-sm">
                        <span className="text-foreground truncate">{p.user_email}</span>
                        <span className="text-muted-foreground">{p.type}</span>
                        <span className="font-medium text-red-600">{fmtMoney(p.amount)}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {reports.length > 1 && (
              <div>
                <h2 className="text-lg font-semibold text-foreground mb-3">Historial</h2>
                <div className="space-y-2">
                  {reports.slice(1).map((r) => (
                    <Card key={r.id}>
                      <CardContent className="p-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                        <span className="font-medium text-foreground">{fmtDate(r.period_start)} – {fmtDate(r.period_end)}</span>
                        <span className="text-muted-foreground">{r.total_rides} viajes</span>
                        <span className="text-muted-foreground">{r.resolved_incidents} incidentes resueltos</span>
                        <span className="text-muted-foreground">{r.payment_issues} problemas de pago</span>
                        <span className="ml-auto font-medium text-foreground">{fmtMoney(r.revenue)}</span>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}