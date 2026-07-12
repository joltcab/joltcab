import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useToast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Loader2, FlaskConical, Search, Trash2, CheckCircle2, XCircle,
  AlertTriangle, ArrowLeft, Brain, TrendingUp,
} from "lucide-react";
import { Link } from "react-router-dom";

export default function IncidentTestRunner() {
  const { toast } = useToast();
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [loading, setLoading] = useState(null);
  const [scenarios, setScenarios] = useState([]);
  const [results, setResults] = useState(null);

  useEffect(() => {
    base44.auth.me()
      .then(u => setUser(u))
      .catch(() => {})
      .finally(() => setAuthLoading(false));
  }, []);

  const handleSeed = async () => {
    setLoading("seed");
    setResults(null);
    try {
      const { data } = await base44.functions.invoke("seedIncidentTestCases", { action: "seed" });
      setScenarios(data.scenarios);
      toast({ title: "Casos creados", description: data.message });
    } catch (err) {
      toast({ variant: "destructive", title: "Error", description: err?.response?.data?.error || err?.message });
    }
    setLoading(null);
  };

  const handleAnalyze = async () => {
    setLoading("analyze");
    try {
      const { data } = await base44.functions.invoke("analyzeIncidentReports", {});
      setResults(data);
      toast({ title: "Análisis completado", description: `${data.auto_detected_issues?.length || 0} problemas detectados.` });
    } catch (err) {
      toast({ variant: "destructive", title: "Error", description: err?.response?.data?.error || err?.message });
    }
    setLoading(null);
  };

  const handleCleanup = async () => {
    setLoading("cleanup");
    try {
      const { data } = await base44.functions.invoke("seedIncidentTestCases", { action: "cleanup" });
      const c = data.cleanup;
      toast({ title: "Limpieza completa", description: `${c.incidents_deleted} incidentes, ${c.rides_deleted} viajes, ${c.transactions_deleted} transacciones eliminados.` });
      setScenarios([]);
      setResults(null);
    } catch (err) {
      toast({ variant: "destructive", title: "Error", description: err?.response?.data?.error || err?.message });
    }
    setLoading(null);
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
        <Card className="max-w-md">
          <CardContent className="pt-6 text-center">
            <AlertTriangle className="w-12 h-12 mx-auto mb-3 text-destructive" />
            <h2 className="text-xl font-bold mb-2">Acceso denegado</h2>
            <p className="text-muted-foreground">Solo administradores de la plataforma pueden acceder.</p>
            <Link to="/LandlordConsole"><Button className="mt-4" variant="outline">Volver</Button></Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Match scenarios with analysis results
  const testResults = scenarios.map(s => {
    const issue = results?.auto_detected_issues?.find(i => i.incident_id === s.incident_id);
    const claim = results?.claim_verifications?.find(c => c.incident_id === s.incident_id);
    const detected = issue?.type || "none";
    const claimStatus = claim?.verification_status || "pending";
    return {
      ...s,
      detected_type: detected,
      claim_status: claimStatus,
      detection_pass: detected === s.expected_detection,
      verification_pass: claimStatus === s.expected_claim_verification,
      issue_detail: issue?.detail,
      claim_detail: claim?.verification_detail,
    };
  });

  const passed = testResults.filter(t => t.detection_pass && t.verification_pass).length;
  const total = testResults.length;

  return (
    <div className="min-h-screen bg-background p-4 md:p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <Link to="/LandlordConsole" className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1 mb-2">
              <ArrowLeft className="w-3 h-3" /> Volver al Console
            </Link>
            <h1 className="text-2xl md:text-3xl font-bold">Probador de Análisis de Incidentes</h1>
            <p className="text-muted-foreground mt-1 text-sm">
              Genera casos de prueba, ejecuta el análisis automático y verifica que el agente detecte correctamente
              pagos duplicados, fallos en el reparto de tarifas y valide reclamos de usuarios.
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap gap-3">
          <Button onClick={handleSeed} disabled={loading !== null}>
            {loading === "seed" ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <FlaskConical className="w-4 h-4 mr-2" />}
            Crear Casos de Prueba
          </Button>
          <Button onClick={handleAnalyze} disabled={loading !== null || scenarios.length === 0} variant="secondary">
            {loading === "analyze" ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Search className="w-4 h-4 mr-2" />}
            Ejecutar Análisis
          </Button>
          <Button onClick={handleCleanup} disabled={loading !== null} variant="outline">
            {loading === "cleanup" ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Trash2 className="w-4 h-4 mr-2" />}
            Limpiar Datos
          </Button>
        </div>

        {/* Summary */}
        {results && testResults.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Resumen de Pruebas</span>
                <Badge variant={passed === total ? "default" : "destructive"} className="text-sm">
                  {passed}/{total} exitosas
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center">
                  <p className="text-2xl font-bold text-red-600">{results.summary.critical || 0}</p>
                  <p className="text-xs text-muted-foreground">Críticos</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-orange-600">{results.summary.high || 0}</p>
                  <p className="text-xs text-muted-foreground">Altos</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-amber-600">{results.summary.medium || 0}</p>
                  <p className="text-xs text-muted-foreground">Medios</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-primary">{results.claim_summary?.verified || 0}</p>
                  <p className="text-xs text-muted-foreground">Reclamos verificados</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Scenario Cards */}
        {testResults.length > 0 && (
          <div className="space-y-3">
            {testResults.map(t => {
              const allPass = t.detection_pass && t.verification_pass;
              return (
                <Card key={t.scenario_id} className={allPass ? "border-green-500/40" : "border-destructive/40"}>
                  <CardHeader className="pb-3">
                    <CardTitle className="flex items-center justify-between text-base">
                      <span className="flex items-center gap-2">
                        {allPass ? <CheckCircle2 className="w-5 h-5 text-green-500" /> : <XCircle className="w-5 h-5 text-destructive" />}
                        {t.scenario_id}. {t.name}
                      </span>
                      <Badge variant={allPass ? "default" : "destructive"}>{allPass ? "PASS" : "FAIL"}</Badge>
                    </CardTitle>
                    <p className="text-xs text-muted-foreground">{t.description}</p>
                  </CardHeader>
                  {results && (
                    <CardContent className="pt-0 space-y-3">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <p className="text-xs font-semibold text-muted-foreground uppercase">Detección Automática</p>
                          <div className="flex items-center gap-2 text-sm">
                            <span className="text-muted-foreground">Esperado:</span>
                            <Badge variant="outline">{t.expected_detection}</Badge>
                          </div>
                          <div className="flex items-center gap-2 text-sm">
                            <span className="text-muted-foreground">Detectado:</span>
                            <Badge variant={t.detection_pass ? "default" : "destructive"}>{t.detected_type}</Badge>
                            {t.detection_pass
                              ? <CheckCircle2 className="w-4 h-4 text-green-500" />
                              : <XCircle className="w-4 h-4 text-destructive" />}
                          </div>
                        </div>
                        <div className="space-y-1">
                          <p className="text-xs font-semibold text-muted-foreground uppercase">Verificación de Reclamo</p>
                          <div className="flex items-center gap-2 text-sm">
                            <span className="text-muted-foreground">Esperado:</span>
                            <Badge variant="outline">{t.expected_claim_verification}</Badge>
                          </div>
                          <div className="flex items-center gap-2 text-sm">
                            <span className="text-muted-foreground">Obtenido:</span>
                            <Badge variant={t.verification_pass ? "default" : "destructive"}>{t.claim_status}</Badge>
                            {t.verification_pass
                              ? <CheckCircle2 className="w-4 h-4 text-green-500" />
                              : <XCircle className="w-4 h-4 text-destructive" />}
                          </div>
                        </div>
                      </div>
                      {t.issue_detail && (
                        <p className="text-xs bg-muted/50 rounded p-2">{t.issue_detail}</p>
                      )}
                      {t.claim_detail && (
                        <p className="text-xs bg-muted/50 rounded p-2">{t.claim_detail}</p>
                      )}
                    </CardContent>
                  )}
                </Card>
              );
            })}
          </div>
        )}

        {/* AI Analysis */}
        {results?.ai_analysis && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="w-5 h-5 text-primary" /> Análisis de IA
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {results.ai_analysis.overall_status && (
                <p className="text-sm font-medium">{results.ai_analysis.overall_status}</p>
              )}
              {results.ai_analysis.patterns?.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase mb-2 flex items-center gap-1">
                    <TrendingUp className="w-3 h-3" /> Patrones Detectados
                  </p>
                  <ul className="list-disc list-inside space-y-1">
                    {results.ai_analysis.patterns.map((p, i) => <li key={i} className="text-sm">{p}</li>)}
                  </ul>
                </div>
              )}
              {results.ai_analysis.recommendations?.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase mb-2">Recomendaciones</p>
                  <div className="space-y-2">
                    {results.ai_analysis.recommendations.map((r, i) => (
                      <div key={i} className="text-sm bg-muted/50 rounded p-2">
                        <p className="font-medium">{r.issue_title}</p>
                        <p className="text-muted-foreground">{r.action}</p>
                        <Badge variant="outline" className="mt-1 text-xs">{r.priority}</Badge>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Empty State */}
        {scenarios.length === 0 && !loading && (
          <Card>
            <CardContent className="pt-6 text-center text-muted-foreground">
              <FlaskConical className="w-12 h-12 mx-auto mb-3 opacity-40" />
              <p className="text-sm">No hay casos de prueba creados. Haz clic en "Crear Casos de Prueba" para comenzar.</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}