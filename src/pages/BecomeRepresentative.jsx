import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useToast } from "@/components/ui/use-toast";
import { createPageUrl } from "@/utils";
import {
  DollarSign, Users, Truck, Share2, Check, ArrowRight,
  TrendingUp, Globe, Shield, UserPlus, Headphones
} from "lucide-react";

export default function BecomeRepresentative() {
  const { toast } = useToast();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [existingRep, setExistingRep] = useState(null);
  const [done, setDone] = useState(false);
  const [repCode, setRepCode] = useState("");
  const [form, setForm] = useState({
    full_name: "",
    phone: "",
    bio: "",
    country: ""
  });

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const isAuth = await base44.auth.isAuthenticated();
        if (!isAuth) {
          base44.auth.redirectToLogin(createPageUrl("BecomeRepresentative"));
          return;
        }
        const me = await base44.auth.me();
        setUser(me);
        setForm(f => ({ ...f, full_name: me.full_name || "" }));
        const reps = await base44.entities.PlatformRep.filter({ user_email: me.email });
        if (reps && reps.length > 0) setExistingRep(reps[0]);
      } catch {
        base44.auth.redirectToLogin(createPageUrl("BecomeRepresentative"));
      } finally {
        setLoading(false);
      }
    };
    checkAuth();
  }, []);

  const handleChange = (e) => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async () => {
    if (!form.full_name) {
      toast({ variant: "destructive", title: "Error", description: "Nombre completo es obligatorio" });
      return;
    }
    setSubmitting(true);
    try {
      const { data } = await base44.functions.invoke("registerRepresentative", form);
      if (data?.success) {
        setRepCode(data.rep_code);
        setDone(true);
      } else {
        throw new Error(data?.error || "Error en el registro");
      }
    } catch (err) {
      if (err?.response?.status === 409 && err?.response?.data?.rep_code) {
        setExistingRep({ rep_code: err.response.data.rep_code });
      } else {
        toast({
          variant: "destructive",
          title: "Error",
          description: err?.response?.data?.error || err?.message || "No se pudo completar el registro."
        });
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-muted border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  if (existingRep && !done) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="max-w-md w-full text-center space-y-5">
          <div className="w-16 h-16 bg-primary/15 rounded-full flex items-center justify-center mx-auto">
            <Check className="w-8 h-8 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Ya eres representante</h1>
            <p className="text-muted-foreground mt-2">Tu código de referido es:</p>
            <p className="text-2xl font-bold text-primary mt-1">{existingRep.rep_code}</p>
          </div>
          <button
            onClick={() => window.location.href = createPageUrl("RepresentativeDashboard")}
            className="w-full bg-primary text-primary-foreground font-semibold py-3 rounded-lg hover:bg-primary/90 transition-colors"
          >
            Ir a mi panel →
          </button>
        </div>
      </div>
    );
  }

  if (done) {
    const shareUrl = `${window.location.origin}${createPageUrl("TenantSignup")}?rep_code=${repCode}`;
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="max-w-md w-full text-center space-y-5">
          <div className="w-16 h-16 bg-primary/15 rounded-full flex items-center justify-center mx-auto">
            <Shield className="w-8 h-8 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">¡Registro exitoso! 🎉</h1>
            <p className="text-muted-foreground mt-2">Tu código de representante es:</p>
            <p className="text-2xl font-bold text-primary mt-1">{repCode}</p>
          </div>
          <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-4 text-left">
            <p className="text-sm font-semibold text-yellow-700 dark:text-yellow-300 flex items-center gap-2">
              <Shield className="w-4 h-4" /> Verificación obligatoria
            </p>
            <p className="text-xs text-yellow-700 dark:text-yellow-300 mt-1">
              Para activar tu cuenta y empezar a generar comisiones, debes completar el proceso de verificación.
              Necesitas: identificación oficial, comprobante de domicilio, datos fiscales, datos bancarios y referencias profesionales.
            </p>
          </div>
          <button
            onClick={() => window.location.href = createPageUrl("RepVerification")}
            className="w-full bg-primary text-primary-foreground font-semibold py-3 rounded-lg hover:bg-primary/90 transition-colors"
          >
            Completar verificación →
          </button>
          <button
            onClick={() => window.location.href = createPageUrl("RepresentativeDashboard")}
            className="w-full text-muted-foreground text-sm hover:text-foreground transition-colors"
          >
            Ir a mi panel →
          </button>
        </div>
      </div>
    );
  }

  const benefits = [
    {
      icon: DollarSign,
      title: "Comisión Directa",
      desc: "Gana hasta 1% de cada viaje de las empresas que refieras. Comisión residual de por vida.",
      color: "text-green-500 bg-green-500/10"
    },
    {
      icon: Users,
      title: "Comisión Indirecta",
      desc: "Sugiere conductores y usuarios a tus empresas referidas y gana comisiones adicionales por cada viaje.",
      color: "text-blue-500 bg-blue-500/10"
    },
    {
      icon: Headphones,
      title: "Marketplace de Dispatchers",
      desc: "Conecta dispatchers independientes con empresas de transporte y expande tus ingresos.",
      color: "text-purple-500 bg-purple-500/10"
    }
  ];

  const steps = [
    { num: 1, title: "Regístrate", desc: "Completa el formulario y recibe tu código de representante" },
    { num: 2, title: "Refiere empresas", desc: "Comparte tu código con empresas de transporte" },
    { num: 3, title: "Gana comisiones", desc: "Recibe comisión residual en cada viaje de tus referidos" }
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <header className="border-b border-border bg-card">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center gap-3">
          <div className="w-9 h-9 bg-primary rounded-lg flex items-center justify-center">
            <Shield className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="font-bold text-foreground text-sm">JoltCab</h1>
            <p className="text-xs text-muted-foreground">Programa de Representantes</p>
          </div>
          <button
            onClick={() => window.location.href = createPageUrl("Home")}
            className="ml-auto text-sm text-muted-foreground hover:text-foreground"
          >
            ← Volver
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-10 space-y-12">
        {/* Hero Section */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-medium">
            <TrendingUp className="w-3 h-3" /> Programa de Representantes
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-foreground">
            Conviértete en Representante de JoltCab
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Gana comisiones residuales refiriendo empresas de transporte a la plataforma.
            Hasta 1% de cada viaje, de por vida.
          </p>
        </div>

        {/* Benefits */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {benefits.map((b, i) => {
            const Icon = b.icon;
            return (
              <div key={i} className="bg-card border border-border rounded-xl p-5 space-y-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${b.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-foreground">{b.title}</h3>
                <p className="text-sm text-muted-foreground">{b.desc}</p>
              </div>
            );
          })}
        </div>

        {/* How It Works */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-foreground text-center">Cómo funciona</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {steps.map((s) => (
              <div key={s.num} className="text-center space-y-2">
                <div className="w-10 h-10 rounded-full bg-primary text-primary-foreground font-bold flex items-center justify-center mx-auto">
                  {s.num}
                </div>
                <h4 className="font-semibold text-foreground text-sm">{s.title}</h4>
                <p className="text-xs text-muted-foreground">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Registration Form */}
        <div className="max-w-xl mx-auto bg-card border border-border rounded-xl p-6 space-y-5">
          <div className="text-center">
            <h2 className="text-xl font-bold text-foreground">Solicita tu registro</h2>
            <p className="text-sm text-muted-foreground mt-1">Completa el formulario y recibe tu código de representante</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-sm font-medium text-foreground">Nombre completo *</label>
              <input
                name="full_name"
                value={form.full_name}
                onChange={handleChange}
                className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                placeholder="Juan Pérez"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Teléfono</label>
              <input
                name="phone"
                value={form.phone}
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
            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-sm font-medium text-foreground">Biografía profesional</label>
              <textarea
                name="bio"
                value={form.bio}
                onChange={handleChange}
                rows={3}
                className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-none"
                placeholder="Cuéntanos sobre tu experiencia en el sector transporte..."
              />
            </div>
          </div>

          <button
            onClick={handleSubmit}
            disabled={submitting || !form.full_name}
            className="w-full bg-primary text-primary-foreground font-semibold py-3 rounded-lg hover:bg-primary/90 disabled:opacity-40 transition-colors flex items-center justify-center gap-2"
          >
            {submitting ? (
              <div className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
            ) : (
              <>Registrarme como representante <ArrowRight className="w-4 h-4" /></>
            )}
          </button>
        </div>
      </main>
    </div>
  );
}