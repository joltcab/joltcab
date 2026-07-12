import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { useToast } from "@/components/ui/use-toast";
import { createPageUrl } from "@/utils";
import { Shield, Check, Loader2, Building2, CreditCard, Rocket } from "lucide-react";

const FEATURES = {
  starter: ["Hasta 10 conductores", "Dispatch básico", "App de pasajeros", "Soporte por email"],
  growth: ["Hasta 50 conductores", "Dispatch avanzado", "Cuentas corporativas", "Reportes en vivo", "Soporte prioritario"],
  scale: ["Conductores ilimitados", "Multi-ciudad", "API y webhooks", "White-label", "Gerente de cuenta dedicado"]
};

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
    agree: false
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
      const { data } = await base44.functions.invoke("registerTenant", {
        company_name: form.company_name,
        legal_name: form.legal_name,
        full_name: form.full_name,
        contact_email: form.contact_email,
        contact_phone: form.contact_phone,
        country: form.country,
        subdomain: form.subdomain,
        password: form.password,
        plan_id: selectedPlan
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
            <p className="text-foreground">1. Verifica tu cuenta en el correo</p>
            <p className="text-foreground">2. Entra a la plataforma con tu correo y contraseña</p>
            <p className="text-foreground">3. Configura tu flota y comienza a operar</p>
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
            </div>

            <label className="flex items-start gap-2 text-sm text-muted-foreground cursor-pointer">
              <input
                type="checkbox"
                name="agree"
                checked={form.agree}
                onChange={handleChange}
                className="mt-0.5"
              />
              <span>Acepto los términos del servicio y la política de privacidad. Entiendo que después de los 30 días de prueba se cobrará automáticamente el plan seleccionado.</span>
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
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-xl font-bold text-foreground">Elige tu plan</h2>
              <p className="text-sm text-muted-foreground">Empieza gratis 30 días · Cambia o cancela cuando quieras</p>
            </div>

            {plansLoading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="w-6 h-6 text-primary animate-spin" />
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {plans.map(plan => {
                  const isSelected = selectedPlan === plan.id;
                  const features = FEATURES[plan.name?.toLowerCase()] || plan.features || [];
                  const priceLabel = plan.pricing_model === "per_driver"
                    ? `$${plan.per_driver_fee}/conductor`
                    : plan.pricing_model === "flat_fleet"
                    ? `$${plan.fleet_flat_fee}/flota`
                    : `${(plan.commission_rate * 100).toFixed(0)}% comisión`;
                  return (
                    <div
                      key={plan.id}
                      onClick={() => setSelectedPlan(plan.id)}
                      className={`relative rounded-xl border-2 p-5 cursor-pointer transition-all ${
                        isSelected ? "border-primary bg-primary/5" : "border-border bg-card hover:border-primary/40"
                      }`}
                    >
                      {plan.is_featured && (
                        <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                          RECOMENDADO
                        </span>
                      )}
                      <h3 className="font-bold text-foreground text-lg">{plan.name}</h3>
                      <p className="text-xs text-muted-foreground mb-3">{plan.description || ""}</p>
                      <div className="mb-4">
                        <span className="text-2xl font-bold text-foreground">{priceLabel}</span>
                        <span className="text-xs text-muted-foreground">/mes</span>
                        <p className="text-[11px] text-muted-foreground mt-0.5">+ ${plan.base_fee} cuota base mensual</p>
                      </div>
                      <ul className="space-y-2">
                        {features.map((f, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm text-foreground">
                            <Check className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
                            {f}
                          </li>
                        ))}
                      </ul>
                      {isSelected && (
                        <div className="mt-3 flex items-center gap-1.5 text-sm font-medium text-primary">
                          <Check className="w-4 h-4" /> Seleccionado
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            <div className="flex gap-3 max-w-xl mx-auto">
              <button
                onClick={() => setStep(1)}
                className="px-5 py-3 rounded-lg border border-border text-foreground font-medium hover:bg-muted transition-colors"
              >
                ← Atrás
              </button>
              <button
                onClick={handleSubmit}
                disabled={!selectedPlan || loading}
                className="flex-1 bg-primary text-primary-foreground font-semibold py-3 rounded-lg hover:bg-primary/90 disabled:opacity-40 transition-colors flex items-center justify-center gap-2"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Rocket className="w-4 h-4" />}
                {loading ? "Creando empresa…" : "Iniciar prueba de 30 días"}
              </button>
            </div>
          </div>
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