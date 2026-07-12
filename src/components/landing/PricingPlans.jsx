import React from "react";
import { Check, Loader2, Sparkles, ArrowLeft, Rocket } from "lucide-react";

const FEATURES = {
  starter: ["Hasta 10 conductores", "Dispatch básico", "App de pasajeros", "Soporte por email"],
  growth: ["Hasta 50 conductores", "Dispatch avanzado", "Cuentas corporativas", "Reportes en vivo", "Soporte prioritario"],
  scale: ["Conductores ilimitados", "Multi-ciudad", "API y webhooks", "White-label", "Gerente de cuenta dedicado"]
};

function priceLabel(plan) {
  if (plan.pricing_model === "per_driver") return { value: `$${plan.per_driver_fee}`, unit: "/conductor/mes" };
  if (plan.pricing_model === "flat_fleet") return { value: `$${plan.fleet_flat_fee}`, unit: "/flota/mes" };
  return { value: `${(plan.commission_rate * 100).toFixed(0)}%`, unit: "por viaje" };
}

export default function PricingPlans({ plans, loading, selectedPlan, onSelect, onBack, onSubmit, submitting }) {
  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="w-6 h-6 text-primary animate-spin" />
      </div>
    );
  }

  const sorted = [...plans].sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
  const recommended = sorted.find(p => p.is_featured) || sorted[1] || sorted[0];

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-xl font-bold text-foreground">Elige tu plan</h2>
        <p className="text-sm text-muted-foreground mt-1">
          30 días gratis · Sin tarjeta · Cancela cuando quieras
        </p>
      </div>

      {/* Recommended plan — hero card */}
      {recommended && (
        <div
          onClick={() => onSelect(recommended.id)}
          className={`relative max-w-lg mx-auto rounded-2xl border-2 p-6 cursor-pointer transition-all ${
            selectedPlan === recommended.id
              ? "border-primary bg-primary/5 shadow-lg shadow-primary/10"
              : "border-primary/40 bg-card hover:border-primary/60"
          }`}
        >
          <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground text-[11px] font-bold px-3 py-1 rounded-full flex items-center gap-1">
            <Sparkles className="w-3 h-3" /> MÁS POPULAR
          </div>

          <div className="text-center mb-5">
            <h3 className="text-2xl font-bold text-foreground">{recommended.name}</h3>
            <p className="text-sm text-muted-foreground mt-0.5">{recommended.description || "Ideal para empresas en crecimiento"}</p>
          </div>

          <div className="text-center mb-5">
            <span className="text-4xl font-bold text-foreground">{priceLabel(recommended).value}</span>
            <span className="text-sm text-muted-foreground ml-1">{priceLabel(recommended).unit}</span>
            <p className="text-xs text-muted-foreground mt-1">+ ${recommended.base_fee}/mes cuota base · Prueba 30 días sin cargo</p>
          </div>

          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-5">
            {(FEATURES[recommended.name?.toLowerCase()] || recommended.features || []).map((f, i) => (
              <li key={i} className="flex items-center gap-2 text-sm text-foreground">
                <Check className="w-4 h-4 text-green-500 shrink-0" /> {f}
              </li>
            ))}
          </ul>

          <button
            onClick={(e) => { e.stopPropagation(); onSubmit(); }}
            disabled={!selectedPlan || submitting}
            className="w-full bg-primary text-primary-foreground font-semibold py-3 rounded-lg hover:bg-primary/90 disabled:opacity-40 transition-colors flex items-center justify-center gap-2"
          >
            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Rocket className="w-4 h-4" />}
            {submitting ? "Creando empresa…" : "Empezar prueba gratis"}
          </button>
        </div>
      )}

      {/* Other plans — compact row */}
      <div className="max-w-lg mx-auto grid grid-cols-2 gap-3">
        {sorted.filter(p => p.id !== recommended?.id).map(plan => {
          const isSelected = selectedPlan === plan.id;
          return (
            <div
              key={plan.id}
              onClick={() => onSelect(plan.id)}
              className={`rounded-xl border-2 p-4 cursor-pointer transition-all ${
                isSelected ? "border-primary bg-primary/5" : "border-border bg-card hover:border-primary/40"
              }`}
            >
              <h4 className="font-bold text-foreground">{plan.name}</h4>
              <div className="mt-1 mb-3">
                <span className="text-lg font-bold text-foreground">{priceLabel(plan).value}</span>
                <span className="text-xs text-muted-foreground ml-1">{priceLabel(plan).unit}</span>
              </div>
              <ul className="space-y-1.5">
                {(FEATURES[plan.name?.toLowerCase()] || plan.features || []).slice(0, 3).map((f, i) => (
                  <li key={i} className="flex items-center gap-1.5 text-xs text-foreground">
                    <Check className="w-3.5 h-3.5 text-green-500 shrink-0" /> {f}
                  </li>
                ))}
              </ul>
              {isSelected && (
                <p className="mt-2 text-xs font-medium text-primary flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" /> Seleccionado
                </p>
              )}
            </div>
          );
        })}
      </div>

      <div className="max-w-lg mx-auto">
        <button
          onClick={onBack}
          className="text-sm text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1 mx-auto"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Volver
        </button>
      </div>
    </div>
  );
}