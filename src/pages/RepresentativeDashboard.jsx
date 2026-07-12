import React, { useState, useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { useToast } from "@/components/ui/use-toast";
import { createPageUrl } from "@/utils";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import RepStats from "@/components/rep/RepStats";
import ShareSection from "@/components/rep/ShareSection";
import ReferralList from "@/components/rep/ReferralList";
import { Shield, ArrowLeft, Plus, Banknote, Clock, AlertCircle, FileCheck } from "lucide-react";

export default function RepresentativeDashboard() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showReferralForm, setShowReferralForm] = useState(false);
  const [bankForm, setBankForm] = useState({ bank_account_holder: "", bank_routing_number: "", bank_account_number: "" });
  const [savingBank, setSavingBank] = useState(false);
  const [newReferral, setNewReferral] = useState({ referral_type: "driver", referred_email: "", referred_name: "", tenant_id: "", commission_rate: 0.005, notes: "" });
  const [creatingReferral, setCreatingReferral] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const isAuth = await base44.auth.isAuthenticated();
        if (!isAuth) { base44.auth.redirectToLogin(createPageUrl("RepresentativeDashboard")); return; }
        const me = await base44.auth.me();
        setUser(me);
      } catch {
        base44.auth.redirectToLogin(createPageUrl("RepresentativeDashboard"));
      } finally {
        setLoading(false);
      }
    };
    checkAuth();
  }, []);

  const { data: rep, isLoading: repLoading } = useQuery({
    queryKey: ["platformRep", user?.email],
    queryFn: async () => { const r = await base44.entities.PlatformRep.filter({ user_email: user.email }); return r?.[0] || null; },
    enabled: !!user
  });

  const { data: referrals = [] } = useQuery({
    queryKey: ["platformReferrals", user?.email],
    queryFn: () => base44.entities.PlatformReferral.filter({ rep_email: user.email }, "-created_date", 50),
    enabled: !!user
  });

  const { data: companyReferrals = [] } = useQuery({
    queryKey: ["companyReferrals", user?.email],
    queryFn: () => base44.entities.PlatformReferral.filter({ rep_email: user.email, referral_type: "company", status: "active" }),
    enabled: !!user && showReferralForm
  });

  useEffect(() => {
    if (rep) setBankForm({
      bank_account_holder: rep.bank_account_holder || "",
      bank_routing_number: rep.bank_routing_number || "",
      bank_account_number: rep.bank_account_number || ""
    });
  }, [rep]);

  const handleSaveBank = async () => {
    setSavingBank(true);
    try {
      await base44.entities.PlatformRep.update(rep.id, bankForm);
      queryClient.invalidateQueries({ queryKey: ["platformRep"] });
      toast({ title: "Guardado", description: "Datos bancarios actualizados" });
    } catch (err) {
      toast({ variant: "destructive", title: "Error", description: "No se pudieron guardar los datos" });
    } finally {
      setSavingBank(false);
    }
  };

  const handleCreateReferral = async () => {
    if (!newReferral.referred_email || !newReferral.tenant_id) {
      toast({ variant: "destructive", title: "Error", description: "Email y empresa son obligatorios" });
      return;
    }
    setCreatingReferral(true);
    try {
      const company = companyReferrals.find(c => c.tenant_id === newReferral.tenant_id);
      await base44.entities.PlatformReferral.create({
        rep_email: user.email,
        rep_code: rep.rep_code,
        referral_type: newReferral.referral_type,
        referred_email: newReferral.referred_email.toLowerCase().trim(),
        referred_name: newReferral.referred_name,
        tenant_id: newReferral.tenant_id,
        tenant_name: company?.tenant_name || "",
        commission_type: "indirect",
        commission_rate: Number(newReferral.commission_rate),
        status: "active",
        total_commission_earned: 0,
        total_rides_attributed: 0,
        qualified_date: new Date().toISOString(),
        notes: newReferral.notes
      });
      queryClient.invalidateQueries({ queryKey: ["platformReferrals"] });
      setNewReferral({ referral_type: "driver", referred_email: "", referred_name: "", tenant_id: "", commission_rate: 0.005, notes: "" });
      setShowReferralForm(false);
      toast({ title: "Referido creado", description: "El referido indirecto ha sido registrado" });
    } catch (err) {
      toast({ variant: "destructive", title: "Error", description: err?.message || "No se pudo crear el referido" });
    } finally {
      setCreatingReferral(false);
    }
  };

  if (loading || repLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-muted border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  if (!rep) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="max-w-md w-full text-center space-y-4">
          <Shield className="w-12 h-12 text-muted-foreground mx-auto" />
          <h1 className="text-xl font-bold text-foreground">No eres representante aún</h1>
          <p className="text-sm text-muted-foreground">Regístrate como representante para acceder a este panel.</p>
          <button
            onClick={() => window.location.href = createPageUrl("BecomeRepresentative")}
            className="w-full bg-primary text-primary-foreground font-semibold py-3 rounded-lg hover:bg-primary/90 transition-colors"
          >
            Registrarme →
          </button>
        </div>
      </div>
    );
  }

  const statusBadge = {
    pending: { label: "Pendiente", color: "bg-yellow-500/15 text-yellow-600 dark:text-yellow-400" },
    active: { label: "Activo", color: "bg-green-500/15 text-green-600 dark:text-green-400" },
    suspended: { label: "Suspendido", color: "bg-red-500/15 text-red-600 dark:text-red-400" }
  };
  const badge = statusBadge[rep.status] || statusBadge.pending;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-3">
          <button onClick={() => window.location.href = createPageUrl("UserDashboard")} className="p-2 hover:bg-muted rounded-lg transition-colors">
            <ArrowLeft className="w-5 h-5 text-muted-foreground" />
          </button>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="font-bold text-foreground truncate">{rep.full_name}</h1>
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${badge.color}`}>{badge.label}</span>
            </div>
            <p className="text-xs text-muted-foreground">Código: <span className="font-mono font-semibold text-primary">{rep.rep_code}</span></p>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6 space-y-6">
        {/* Verification status banners */}
        {rep.status === "pending_verification" && (
          <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4 flex items-center gap-3">
            <FileCheck className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0" />
            <div className="flex-1">
              <p className="text-sm font-medium text-blue-700 dark:text-blue-300">Verificación pendiente</p>
              <p className="text-xs text-blue-600 dark:text-blue-400 mt-0.5">Debes completar tu verificación para activar tu cuenta y generar comisiones.</p>
            </div>
            <button onClick={() => window.location.href = createPageUrl("RepVerification")} className="bg-blue-600 text-white text-xs font-medium px-3 py-2 rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap">
              Verificar ahora
            </button>
          </div>
        )}
        {(rep.verification_status === "pending" || rep.verification_status === "under_review") && (
          <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-4 flex items-center gap-3">
            <Clock className="w-5 h-5 text-yellow-600 dark:text-yellow-400 flex-shrink-0" />
            <div>
              <p className="text-sm font-medium text-yellow-700 dark:text-yellow-300">Verificación en revisión</p>
              <p className="text-xs text-yellow-600 dark:text-yellow-400 mt-0.5">Un administrador está revisando tus documentos. Esto puede tomar de 2 a 5 días hábiles.</p>
            </div>
          </div>
        )}
        {rep.verification_status === "rejected" && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm font-medium text-red-700 dark:text-red-300">Verificación rechazada</p>
              <p className="text-xs text-red-600 dark:text-red-400 mt-0.5">{rep.verification_rejection_reason || "Corrige tus documentos y vuelve a enviar."}</p>
            </div>
            <button onClick={() => window.location.href = createPageUrl("RepVerification")} className="bg-red-600 text-white text-xs font-medium px-3 py-2 rounded-lg hover:bg-red-700 transition-colors whitespace-nowrap">
              Reenviar
            </button>
          </div>
        )}

        <RepStats rep={rep} />

        <Tabs defaultValue="overview">
          <TabsList className="grid w-full grid-cols-3 max-w-md">
            <TabsTrigger value="overview">Resumen</TabsTrigger>
            <TabsTrigger value="referrals">Referidos</TabsTrigger>
            <TabsTrigger value="settings">Ajustes</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6 mt-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <ShareSection repCode={rep.rep_code} />
              <div className="space-y-3">
                <h3 className="font-bold text-foreground">Referidos recientes</h3>
                <ReferralList referrals={referrals.slice(0, 5)} />
              </div>
            </div>
          </TabsContent>

          {/* Referrals Tab */}
          <TabsContent value="referrals" className="space-y-4 mt-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-foreground">Todos los referidos</h3>
              <button
                onClick={() => setShowReferralForm(!showReferralForm)}
                className="flex items-center gap-1.5 bg-primary text-primary-foreground text-sm font-medium px-3 py-2 rounded-lg hover:bg-primary/90 transition-colors"
              >
                <Plus className="w-4 h-4" /> Nuevo referido
              </button>
            </div>

            {showReferralForm && (
              <div className="bg-card border border-border rounded-xl p-5 space-y-4">
                <h4 className="font-semibold text-foreground">Crear referido indirecto</h4>
                <p className="text-xs text-muted-foreground">Sugiere un conductor, usuario o dispatcher a una de tus empresas referidas.</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-muted-foreground">Tipo</label>
                    <select
                      value={newReferral.referral_type}
                      onChange={(e) => setNewReferral(f => ({ ...f, referral_type: e.target.value }))}
                      className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                    >
                      <option value="driver">Conductor</option>
                      <option value="user">Usuario</option>
                      <option value="dispatcher">Dispatcher</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-muted-foreground">Empresa referida</label>
                    <select
                      value={newReferral.tenant_id}
                      onChange={(e) => setNewReferral(f => ({ ...f, tenant_id: e.target.value }))}
                      className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                    >
                      <option value="">Selecciona una empresa</option>
                      {companyReferrals.map(c => (
                        <option key={c.id} value={c.tenant_id}>{c.tenant_name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-muted-foreground">Email del referido</label>
                    <input
                      value={newReferral.referred_email}
                      onChange={(e) => setNewReferral(f => ({ ...f, referred_email: e.target.value }))}
                      className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                      placeholder="email@ejemplo.com"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-muted-foreground">Nombre</label>
                    <input
                      value={newReferral.referred_name}
                      onChange={(e) => setNewReferral(f => ({ ...f, referred_name: e.target.value }))}
                      className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                      placeholder="Nombre completo"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-muted-foreground">Tasa de comisión (%)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={(newReferral.commission_rate * 100).toFixed(1)}
                      onChange={(e) => setNewReferral(f => ({ ...f, commission_rate: Number(e.target.value) / 100 }))}
                      className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                      placeholder="0.5"
                    />
                  </div>
                </div>
                <button
                  onClick={handleCreateReferral}
                  disabled={creatingReferral}
                  className="w-full bg-primary text-primary-foreground text-sm font-medium py-2.5 rounded-lg hover:bg-primary/90 disabled:opacity-40 transition-colors"
                >
                  {creatingReferral ? "Creando..." : "Crear referido"}
                </button>
              </div>
            )}

            <ReferralList referrals={referrals} />
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings" className="space-y-4 mt-4">
            <div className="bg-card border border-border rounded-xl p-5 space-y-4 max-w-xl">
              <div className="flex items-center gap-2">
                <Banknote className="w-5 h-5 text-primary" />
                <h3 className="font-bold text-foreground">Datos bancarios</h3>
              </div>
              <p className="text-xs text-muted-foreground">Estos datos se usan para depositar tus comisiones acumuladas.</p>
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">Titular de la cuenta</label>
                  <input
                    value={bankForm.bank_account_holder}
                    onChange={(e) => setBankForm(f => ({ ...f, bank_account_holder: e.target.value }))}
                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                    placeholder="Nombre del titular"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">Número de ruta (routing)</label>
                  <input
                    value={bankForm.bank_routing_number}
                    onChange={(e) => setBankForm(f => ({ ...f, bank_routing_number: e.target.value }))}
                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                    placeholder="000000000"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">Número de cuenta</label>
                  <input
                    value={bankForm.bank_account_number}
                    onChange={(e) => setBankForm(f => ({ ...f, bank_account_number: e.target.value }))}
                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                    placeholder="0000000000"
                  />
                </div>
              </div>
              <button
                onClick={handleSaveBank}
                disabled={savingBank}
                className="w-full bg-primary text-primary-foreground text-sm font-medium py-2.5 rounded-lg hover:bg-primary/90 disabled:opacity-40 transition-colors"
              >
                {savingBank ? "Guardando..." : "Guardar datos bancarios"}
              </button>
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}