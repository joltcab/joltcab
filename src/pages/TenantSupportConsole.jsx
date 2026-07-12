import React, { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { useToast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Loader2, Shield, Building2, AlertTriangle, CheckCircle, XCircle,
  DollarSign, Car, Users, TrendingUp, Wrench, ArrowRight, Activity
} from "lucide-react";
import { Link } from "react-router-dom";

const SEVERITY_STYLES = {
  critical: { bg: "bg-red-500/10", border: "border-red-500/30", text: "text-red-600", icon: XCircle },
  high: { bg: "bg-orange-500/10", border: "border-orange-500/30", text: "text-orange-600", icon: AlertTriangle },
  medium: { bg: "bg-amber-500/10", border: "border-amber-500/30", text: "text-amber-600", icon: AlertTriangle },
  low: { bg: "bg-blue-500/10", border: "border-blue-500/30", text: "text-blue-600", icon: Activity },
};

export default function TenantSupportConsole() {
  const { toast } = useToast();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedTenant, setSelectedTenant] = useState("");
  const [running, setRunning] = useState(false);
  const [diagnostics, setDiagnostics] = useState(null);

  useEffect(() => {
    base44.auth.me()
      .then(u => {
        setUser(u);
        if (u?.role !== "admin") {
          toast({ variant: "destructive", title: "Acceso denegado", description: "Solo administradores de la plataforma." });
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const { data: tenants = [] } = useQuery({
    queryKey: ["allTenants"],
    queryFn: () => base44.entities.Tenant.list("-created_date", 500),
    enabled: !!user && user.role === "admin",
  });

  const runDiagnostics = async () => {
    if (!selectedTenant) return;
    setRunning(true);
    setDiagnostics(null);
    try {
      const { data } = await base44.functions.invoke("tenantDiagnostics", { tenant_id: selectedTenant });
      setDiagnostics(data);
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Diagnóstico falló",
        description: err?.response?.data?.error || err?.message || "Could not run diagnostics.",
      });
    } finally {
      setRunning(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  if (!user || user.role !== "admin") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <div className="text-center space-y-3 max-w-sm">
          <Shield className="w-12 h-12 text-muted-foreground mx-auto" />
          <h2 className="text-lg font-bold text-foreground">Acceso restringido</h2>
          <p className="text-sm text-muted-foreground">Solo administradores de la plataforma.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="max-w-6xl mx-auto px-4 py-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                <Wrench className="w-5 h-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-foreground">Tenant Support Console</h1>
                <p className="text-sm text-muted-foreground">Investiga y resuelve problemas técnicos de cualquier empresa</p>
              </div>
            </div>
            <Link
              to="/SupportAgent"
              className="inline-flex items-center gap-2 bg-primary/10 text-primary text-sm font-medium px-4 py-2 rounded-lg hover:bg-primary/20 transition-colors"
            >
              <Shield className="w-4 h-4" /> Agente de Soporte IA
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8 space-y-6">
        {/* Tenant selector */}
        <div className="rounded-xl border border-border bg-card p-6">
          <label className="block text-sm font-medium text-foreground mb-2">Seleccionar empresa</label>
          <div className="flex flex-col sm:flex-row gap-3">
            <Select value={selectedTenant} onValueChange={setSelectedTenant}>
              <SelectTrigger className="flex-1">
                <SelectValue placeholder="— Selecciona una empresa —" />
              </SelectTrigger>
              <SelectContent>
                {(tenants || []).map(t => (
                  <SelectItem key={t.id} value={t.id}>
                    {t.name} {t.status === "suspended" ? "⚠️" : ""}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button onClick={runDiagnostics} disabled={!selectedTenant || running} className="sm:min-w-40">
              {running ? <Loader2 className="w-4 h-4 animate-spin" /> : <Activity className="w-4 h-4" />}
              {running ? "Diagnosticando…" : "Ejecutar diagnóstico"}
            </Button>
          </div>
        </div>

        {diagnostics && (
          <>
            {/* Summary stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <StatCard icon={Car} label="Total Rides" value={diagnostics.summary.total_rides} color="text-blue-600" />
              <StatCard icon={CheckCircle} label="Completed" value={diagnostics.summary.completed_rides} color="text-green-600" />
              <StatCard icon={Users} label="Active Drivers" value={`${diagnostics.summary.active_drivers}/${diagnostics.summary.total_drivers}`} color="text-purple-600" />
              <StatCard icon={DollarSign} label="Pending Payments" value={`$${diagnostics.summary.total_earnings_pending.toFixed(2)}`} color="text-orange-600" />
            </div>

            {/* Issues */}
            <section className="rounded-xl border border-border bg-card p-6">
              <div className="flex items-center gap-2 mb-4">
                <AlertTriangle className="w-5 h-5 text-primary" />
                <h2 className="font-bold text-foreground">Problemas detectados ({diagnostics.issues.length})</h2>
              </div>

              {diagnostics.issues.length === 0 ? (
                <div className="flex items-center gap-3 text-green-600 py-4">
                  <CheckCircle className="w-5 h-5" />
                  <span className="font-medium">No se detectaron problemas. Todo funciona correctamente.</span>
                </div>
              ) : (
                <div className="space-y-3">
                  {diagnostics.issues.map((issue, i) => {
                    const style = SEVERITY_STYLES[issue.severity] || SEVERITY_STYLES.medium;
                    const Icon = style.icon;
                    return (
                      <div key={i} className={`flex items-start gap-3 p-4 rounded-lg border ${style.bg} ${style.border}`}>
                        <Icon className={`w-5 h-5 ${style.text} flex-shrink-0 mt-0.5`} />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-semibold text-foreground text-sm">{issue.title}</span>
                            <span className={`text-xs px-2 py-0.5 rounded-full ${style.bg} ${style.text} uppercase font-medium`}>{issue.severity}</span>
                            <span className="text-xs text-muted-foreground">{issue.category}</span>
                          </div>
                          <p className="text-sm text-muted-foreground mt-1">{issue.detail}</p>
                          {issue.ids && issue.ids.length > 0 && (
                            <p className="text-xs text-muted-foreground mt-1 font-mono">IDs: {issue.ids.slice(0, 5).join(", ")}{issue.ids.length > 5 ? "…" : ""}</p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Tenant & Subscription info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <section className="rounded-xl border border-border bg-card p-6">
                <div className="flex items-center gap-2 mb-3">
                  <Building2 className="w-4 h-4 text-primary" />
                  <h2 className="font-bold text-foreground">Empresa</h2>
                </div>
                <dl className="space-y-2 text-sm">
                  <div className="flex justify-between"><dt className="text-muted-foreground">Nombre:</dt><dd className="font-medium text-foreground">{diagnostics.tenant.name}</dd></div>
                  <div className="flex justify-between"><dt className="text-muted-foreground">Estado:</dt><dd className="font-medium text-foreground capitalize">{diagnostics.tenant.status}</dd></div>
                  <div className="flex justify-between"><dt className="text-muted-foreground">Contacto:</dt><dd className="font-medium text-foreground">{diagnostics.tenant.contact_email}</dd></div>
                  <div className="flex justify-between"><dt className="text-muted-foreground">País:</dt><dd className="font-medium text-foreground">{diagnostics.tenant.country || "—"}</dd></div>
                </dl>
              </section>

              <section className="rounded-xl border border-border bg-card p-6">
                <div className="flex items-center gap-2 mb-3">
                  <TrendingUp className="w-4 h-4 text-primary" />
                  <h2 className="font-bold text-foreground">Suscripción</h2>
                </div>
                {diagnostics.subscription ? (
                  <dl className="space-y-2 text-sm">
                    <div className="flex justify-between"><dt className="text-muted-foreground">Plan:</dt><dd className="font-medium text-foreground">{diagnostics.subscription.plan_name || "—"}</dd></div>
                    <div className="flex justify-between"><dt className="text-muted-foreground">Estado:</dt><dd className="font-medium text-foreground capitalize">{diagnostics.subscription.status}</dd></div>
                    <div className="flex justify-between"><dt className="text-muted-foreground">Modelo:</dt><dd className="font-medium text-foreground">{diagnostics.subscription.pricing_model?.replace("_", " ")}</dd></div>
                    <div className="flex justify-between"><dt className="text-muted-foreground">Próxima factura:</dt><dd className="font-medium text-foreground">{diagnostics.subscription.next_billing_date ? new Date(diagnostics.subscription.next_billing_date).toLocaleDateString() : "—"}</dd></div>
                  </dl>
                ) : (
                  <p className="text-sm text-muted-foreground">Sin suscripción registrada.</p>
                )}
              </section>
            </div>

            {/* Pending earnings */}
            {diagnostics.pending_earnings?.length > 0 && (
              <section className="rounded-xl border border-border bg-card p-6">
                <div className="flex items-center gap-2 mb-3">
                  <DollarSign className="w-4 h-4 text-orange-600" />
                  <h2 className="font-bold text-foreground">Ganancias pendientes de pago ({diagnostics.pending_earnings.length})</h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-muted-foreground border-b border-border">
                        <th className="py-2 pr-4">Conductor</th>
                        <th className="py-2 pr-4">Viaje</th>
                        <th className="py-2 pr-4">Monto</th>
                        <th className="py-2 pr-4">Fecha</th>
                      </tr>
                    </thead>
                    <tbody>
                      {diagnostics.pending_earnings.map(e => (
                        <tr key={e.id} className="border-b border-border/50">
                          <td className="py-2 pr-4 text-foreground">{e.driver_email}</td>
                          <td className="py-2 pr-4 text-muted-foreground font-mono text-xs">{e.ride_id?.slice(0, 8)}…</td>
                          <td className="py-2 pr-4 text-orange-600 font-medium">${e.total_earnings?.toFixed(2)}</td>
                          <td className="py-2 pr-4 text-muted-foreground">{e.date ? new Date(e.date).toLocaleDateString() : "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {/* CTA to agent */}
            <div className="rounded-xl border-2 border-primary/30 bg-primary/5 p-6 flex items-center justify-between gap-4">
              <div>
                <h3 className="font-bold text-foreground">¿Necesitas ayuda resolviendo un problema?</h3>
                <p className="text-sm text-muted-foreground mt-1">El Agente de Soporte IA puede investigar y resolver pagos duplicados, ganancias no repartidas y más.</p>
              </div>
              <Link
                to="/SupportAgent"
                className="inline-flex items-center gap-2 bg-primary text-primary-foreground text-sm font-semibold px-5 py-2.5 rounded-lg hover:bg-primary/90 transition-colors whitespace-nowrap"
              >
                Abrir agente <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </>
        )}
      </main>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="flex items-center gap-2 mb-2">
        <Icon className={`w-4 h-4 ${color}`} />
        <span className="text-xs text-muted-foreground">{label}</span>
      </div>
      <p className="text-xl font-bold text-foreground">{value}</p>
    </div>
  );
}