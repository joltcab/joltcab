import React, { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { useToast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";
import { Loader2, ArrowLeft, Bot, Brain, RefreshCw } from "lucide-react";
import { Link } from "react-router-dom";
import SupportStats from "@/components/support/SupportStats";
import PendingIncidents from "@/components/support/PendingIncidents";
import PaymentsReview from "@/components/support/PaymentsReview";
import DriverAlerts from "@/components/support/DriverAlerts";

export default function SupportDashboard() {
  const { toast } = useToast();
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [aiSummary, setAiSummary] = useState(null);

  useEffect(() => {
    base44.auth.me()
      .then(u => setUser(u))
      .catch(() => {})
      .finally(() => setAuthLoading(false));
  }, []);

  const { data, isLoading, refetch, isFetching } = useQuery({
    queryKey: ["supportDashboard"],
    queryFn: async () => {
      const [incidents, pendingTxns, pendingEarnings, drivers] = await Promise.all([
        base44.entities.IncidentReport.list("-created_date", 100),
        base44.entities.Transaction.filter({ status: "pending" }),
        base44.entities.DriverEarning.filter({ payment_status: "pending" }),
        base44.entities.DriverProfile.list("-created_date", 200),
      ]);

      const pendingIncidents = (incidents || []).filter(i =>
        ["submitted", "under_review", "investigating"].includes(i.status)
      );

      const criticalDrivers = (drivers || []).filter(d =>
        d.device_verification_required ||
        d.registration_status === "rejected" ||
        d.background_check_status === "rejected"
      );

      return { pendingIncidents, pendingTxns: pendingTxns || [], pendingEarnings: pendingEarnings || [], criticalDrivers };
    },
    enabled: !!user && user.role === "admin",
    refetchInterval: 30000,
  });

  const handleAnalyze = async () => {
    setAnalyzing(true);
    try {
      const { data: result } = await base44.functions.invoke("analyzeIncidentReports", {});
      setAiSummary(result);
      toast({ title: "Análisis completado", description: `${result.auto_detected_issues?.length || 0} problemas detectados por IA.` });
    } catch (err) {
      toast({ variant: "destructive", title: "Error", description: err?.response?.data?.error || err?.message });
    }
    setAnalyzing(false);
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
        <p className="text-muted-foreground">Solo administradores pueden acceder.</p>
      </div>
    );
  }

  const counts = {
    incidents: data?.pendingIncidents?.length || 0,
    payments: data?.pendingTxns?.length || 0,
    payouts: data?.pendingEarnings?.length || 0,
    alerts: data?.criticalDrivers?.length || 0,
  };

  return (
    <div className="min-h-screen bg-background p-4 md:p-6">
      <div className="max-w-7xl mx-auto space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <Link to="/LandlordConsole" className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1 mb-1">
              <ArrowLeft className="w-3 h-3" /> Volver al Console
            </Link>
            <h1 className="text-2xl md:text-3xl font-bold">Dashboard de Soporte</h1>
            <p className="text-muted-foreground text-sm mt-1">Vista centralizada de incidentes, pagos y alertas críticas.</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => refetch()} disabled={isFetching}>
              <RefreshCw className={`w-4 h-4 mr-2 ${isFetching ? "animate-spin" : ""}`} /> Actualizar
            </Button>
            <Button variant="secondary" size="sm" onClick={handleAnalyze} disabled={analyzing}>
              {analyzing ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Brain className="w-4 h-4 mr-2" />}
              Analizar con IA
            </Button>
            <Link to="/SupportAgent">
              <Button size="sm"><Bot className="w-4 h-4 mr-2" /> Agente IA</Button>
            </Link>
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12"><Loader2 className="w-6 h-6 text-primary animate-spin" /></div>
        ) : (
          <>
            <SupportStats counts={counts} />
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <PendingIncidents incidents={data.pendingIncidents} />
              <PaymentsReview transactions={data.pendingTxns} earnings={data.pendingEarnings} />
              <DriverAlerts drivers={data.criticalDrivers} />
            </div>
            {aiSummary && (
              <div className="border rounded-lg p-4 bg-muted/30 space-y-2">
                <div className="flex items-center gap-2">
                  <Brain className="w-4 h-4 text-primary" />
                  <h3 className="font-semibold text-sm">Análisis de IA — {aiSummary.auto_detected_issues?.length || 0} problemas detectados</h3>
                </div>
                {aiSummary.ai_analysis?.overall_status && <p className="text-sm">{aiSummary.ai_analysis.overall_status}</p>}
                {aiSummary.ai_analysis?.recommendations?.length > 0 && (
                  <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                    {aiSummary.ai_analysis.recommendations.slice(0, 5).map((r, i) => (
                      <li key={i}><span className="font-medium text-foreground">{r.issue_title}:</span> {r.action}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}