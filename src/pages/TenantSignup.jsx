import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { useToast } from "@/components/ui/use-toast";
import { createPageUrl } from "@/utils";
import { Shield, Check, Building2, CreditCard } from "lucide-react";
import PricingPlans from "@/components/landing/PricingPlans";

export default function TenantSignup() {
  const { toast } = useToast();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [form, setForm] = useState({
    company_name: "",
    legal_name: "",
    full_name: "",
    contact_email: "",
    contact_phone: "",
    country: "",
    subdomain: "",
    password: "",
    agree: false,
    rep_code: new URLSearchParams(window.location.search).get("rep_code") || ""
  });

  const { data: plans = [], isLoading: plansLoading } = useQuery({
    queryKey: ["subscriptionPlans"],
    queryFn: () => base44.entities.SubscriptionPlan.list("sort_order", 10),
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm(f => ({ ...f, [name]: type === "checkbox" ? checked : value }));
  };

  const canStep1 = form.company_name && form.full_name && form.contact_email && form.password && form.agree;

  const handleSubmit = async () => {
    setLoading(true);
    try {
      // Step 1: Register the user account (public endpoint, sends OTP email)
      await base44.auth.register({
        email: form.contact_email.toLowerCase().trim(),
        password: form.password
      });

      // Step 2: Create the tenant, upgrade user to tenant_admin, create subscription
      const { data } = await base44.functions.invoke("registerTenant", {
        company_name: form.company_name,
        legal_name: form.legal_name,
        full_name: form.full_name,
        contact_email: form.contact_email,
        contact_phone: form.contact_phone,
        country: form.country,
        subdomain: form.subdomain,
        plan_id: selectedPlan,
        rep_code: form.rep_code
      });
      if (data?.success) {
        setDone(true);
      } else {
        throw new Error(data?.error || "Error en el registro");
      }
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Error",
        description: err?.response?.data?.error || err?.message || "No se pudo completar el registro."
      });
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="max-w-md w-full text-center space-y-5">
          <div className="w-16 h-16 bg-green-500/15 rounded-full flex items-center justify-center mx-auto">
            <Check className="w-8 h-8 text-green-500" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">¡Empresa creada! 🎉</h1>
            <p className="text-muted-foreground mt-2">
              Tu prueba gratuita de 30 días está activa. Te enviamos un correo de bienvenida a{" "}
              <strong className="text-foreground">{form.contact_email}</strong>.
            </p>
          </div>
          <div className="bg-muted/50 rounded-xl p-4 text-left text-sm space-y-1">
            <p className="text-muted-foreground">Próximos pasos:</p>
            <p className="text-foreground">1. Revisa tu correo — te enviamos un código de verificación</p>
            <p className="text-foreground">2. Inicia sesión con tu correo y contraseña</p>
            <p className="text-foreground">3. Ingresa el código de verificación para activar tu cuenta</p>
          </div>
          <button
            onClick={() => base44.auth.redirectToLogin(createPageUrl("UserDashboard"))}
            className="w-full bg-primary text-primary-foreground font-semibold py-3 rounded-lg hover:bg-primary/90 transition-colors"
          >
            Ir a iniciar sesión
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center gap-3">
          <div className="w-9 h-9 bg-primary rounded-lg flex items-center justify-center">
            <Shield className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="font-bold text-foreground text-sm">JoltCab</h1>
            <p className="text-xs text-muted-foreground">Plataforma SaaS para empresas de transporte</p>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 py-8">
        {/* Stepper */}
        <div className="flex items-center justify-center gap-2 mb-8">
          {[1, 2].map(s => (
            <div key={s} className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                step >= s ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
              }`}>{s}</div>
              {s === 1 && <div className={`w-12 h-0.5 ${step >= 2 ? "bg-primary" : "bg-muted"}`} />}
            </div>
          ))}
        </div>

        {step === 1 && (
          <div className="max-w-xl mx-auto space-y-5">
            <div className="text-center">
              <h2 className="text-xl font-bold text-foreground">Registra tu empresa</h2>
              <p className="text-sm text-muted-foreground">30 días de prueba gratis · Sin tarjeta requerida</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">Nombre de la empresa *</label>
                <input
                  name="company_name"
                  value={form.company_name}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  placeholder="Taxi Express SA"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">Razón social</label>
                <input
                  name="legal_name"
                  value={form.legal_name}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  placeholder="Taxi Express Sociedad Anónima"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">Tu nombre completo *</label>
                <input
                  name="full_name"
                  value={form.full_name}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  placeholder="Juan Pérez"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">Correo electrónico *</label>
                <input
                  name="contact_email"
                  type="email"
                  value={form.contact_email}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  placeholder="juan@taxiexpress.com"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">Teléfono</label>
                <input
                  name="contact_phone"
                  value={form.contact_phone}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  placeholder="+1 555 000 0000"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">País</label>
                <input
                  name="country"
                  value={form.country}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  placeholder="México"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">Contraseña *</label>
                <input
                  name="password"
                  type="password"
                  value={form.password}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  placeholder="••••••••"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">Subdominio (opcional)</label>
                <div className="flex items-center">
                  <input
                    name="subdomain"
                    value={form.subdomain}
                    onChange={handleChange}
                    className="w-full rounded-l-lg border border-r-0 border-input bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                    placeholder="taxiexpress"
                  />
                  <span className="rounded-r-lg border border-input bg-muted px-3 py-2.5 text-sm text-muted-foreground">.joltcab.app</span>
                </div>
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-sm font-medium text-foreground">Código de representante (opcional)</label>
                <input
                  name="rep_code"
                  value={form.rep_code}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  placeholder="REP-XXXXXX — Si un representante te refirió, ingresa su código"
                />
              </div>
            </div>

            <label className="flex items-start gap-2 text-sm text-muted-foreground cursor-pointer">
              <input
                type="checkbox"
                name="agree"
                checked={form.agree}
                onChange={handleChange}
                className="mt-0.5"
              />
              <span>Acepto los <a href={createPageUrl("Terms")} target="_blank" className="text-primary underline">términos del servicio</a> y la política de privacidad. Entiendo que después de los 30 días de prueba se cobrará automáticamente el plan seleccionado, y asumo la responsabilidad total sobre conductores, vehículos, seguros y permisos.</span>
            </label>

            <button
              onClick={() => setStep(2)}
              disabled={!canStep1}
              className="w-full bg-primary text-primary-foreground font-semibold py-3 rounded-lg hover:bg-primary/90 disabled:opacity-40 transition-colors"
            >
              Elegir plan →
            </button>
          </div>
        )}

        {step === 2 && (
          <PricingPlans
            plans={plans}
            loading={plansLoading}
            selectedPlan={selectedPlan}
            onSelect={setSelectedPlan}
            onBack={() => setStep(1)}
            onSubmit={handleSubmit}
            submitting={loading}
          />
        )}

        {/* Trust badges */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-6 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5"><Building2 className="w-3.5 h-3.5" /> Multi-tenant seguro</span>
          <span className="flex items-center gap-1.5"><CreditCard className="w-3.5 h-3.5" /> Sin tarjeta durante la prueba</span>
          <span className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5" /> Cancela cuando quieras</span>
        </div>
      </main>
    </div>
  );
}