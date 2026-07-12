import React, { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { useToast } from "@/components/ui/use-toast";
import { CreditCard, Loader2, Check, AlertCircle, Shield, Calendar, Sparkles, Building2, PartyPopper, Settings } from "lucide-react";
import { Link } from "react-router-dom";

export default function Billing() {
  const { toast } = useToast();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [redirecting, setRedirecting] = useState(false);

  useEffect(() => {
    base44.auth.me()
      .then(u => setUser(u))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const { data: subscription, isLoading: subLoading, refetch } = useQuery({
    queryKey: ["mySubscription", user?.tenant_id],
    queryFn: async () => {
      const subs = await base44.entities.TenantSubscription.filter({ tenant_id: user.tenant_id });
      return subs?.[0] || null;
    },
    enabled: !!user?.tenant_id,
    refetchInterval: 5000, // poll for pending → active transition after checkout
  });

  const handleActivate = async () => {
    setRedirecting(true);
    try {
      const { data } = await base44.functions.invoke("create-checkout", {});
      if (data?.redirectUrl) {
        window.location.href = data.redirectUrl;
      } else {
        throw new Error(data?.error || "No redirect URL returned");
      }
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Error",
        description: err?.response?.data?.error || err?.message || "Could not start checkout.",
      });
      setRedirecting(false);
    }
  };

  if (loading || subLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <p className="text-muted-foreground">Please log in to manage billing.</p>
      </div>
    );
  }

  if (user.role !== "tenant_admin") {
    const isPlatformAdmin = user.role === "admin";
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <div className="text-center space-y-4 max-w-sm">
          <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
            <Building2 className="w-7 h-7 text-primary" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-foreground">
              {isPlatformAdmin ? "Landlord Console" : "Registra tu empresa"}
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              {isPlatformAdmin
                ? "Eres administrador de la plataforma. Gestiona las empresas desde el Landlord Console."
                : "Necesitas una cuenta de empresa para gestionar la facturación. Registra tu empresa y obtén 30 días de prueba gratis."}
            </p>
          </div>
          <Link
            to={isPlatformAdmin ? "/LandlordConsole" : "/TenantSignup"}
            className="inline-flex items-center gap-2 bg-primary text-primary-foreground font-semibold px-6 py-2.5 rounded-lg hover:bg-primary/90 transition-colors"
          >
            {isPlatformAdmin ? "Ir al Landlord Console" : "Registrar empresa"}
          </Link>
        </div>
      </div>
    );
  }

  const status = subscription?.status || "trial";
  const hasWixSubscription = !!subscription?.wix_subscription_id;
  const isPending = !!subscription?.wix_checkout_id && !hasWixSubscription;
  const nextBilling = subscription?.next_billing_date;

  const statusConfig = {
    trial: { label: "Trial", color: "bg-amber-500/15 text-amber-600", icon: Sparkles },
    active: { label: "Active", color: "bg-green-500/15 text-green-600", icon: Check },
    past_due: { label: "Past Due", color: "bg-red-500/15 text-red-600", icon: AlertCircle },
    cancelled: { label: "Cancelled", color: "bg-muted text-muted-foreground", icon: AlertCircle },
  };
  const StatusIcon = statusConfig[status]?.icon || Shield;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="max-w-3xl mx-auto px-4 py-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                <CreditCard className="w-5 h-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-foreground">Billing & Subscription</h1>
                <p className="text-sm text-muted-foreground">Manage your plan and payment</p>
              </div>
            </div>
            <Link
              to="/TenantSettings"
              className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors"
            >
              <Settings className="w-4 h-4" /> Company Settings
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8 space-y-6">
        {/* Current Plan Card */}
        <div className="rounded-xl border border-border bg-card p-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Current Plan</p>
              <h2 className="text-2xl font-bold text-foreground">{subscription?.plan_name || "—"}</h2>
              <p className="text-sm text-muted-foreground capitalize">{subscription?.pricing_model?.replace("_", " ")} billing</p>
            </div>
            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${statusConfig[status]?.color}`}>
              <StatusIcon className="w-3.5 h-3.5" />
              {statusConfig[status]?.label}
            </span>
          </div>

          {nextBilling && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Calendar className="w-4 h-4" />
              <span>Next billing date: <strong className="text-foreground">{new Date(nextBilling).toLocaleDateString()}</strong></span>
            </div>
          )}
        </div>

        {/* Activate / Status */}
        {status === "trial" && !hasWixSubscription && (
          <div className="rounded-xl border-2 border-primary/30 bg-primary/5 p-6">
            {isPending ? (
              <div className="text-center space-y-3">
                <Loader2 className="w-8 h-8 text-primary animate-spin mx-auto" />
                <div>
                  <h3 className="font-bold text-foreground">Confirming your payment…</h3>
                  <p className="text-sm text-muted-foreground">We're activating your subscription. This page will update automatically.</p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <h3 className="font-bold text-foreground text-lg">Activate your subscription</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Enter your payment details to secure your plan. Your 30-day free trial continues — you won't be charged until the trial ends.
                  </p>
                </div>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-center gap-2 text-foreground"><Check className="w-4 h-4 text-green-500" /> 30 days completely free</li>
                  <li className="flex items-center gap-2 text-foreground"><Check className="w-4 h-4 text-green-500" /> Auto-charged monthly after trial</li>
                  <li className="flex items-center gap-2 text-foreground"><Check className="w-4 h-4 text-green-500" /> Cancel or upgrade anytime</li>
                </ul>
                <button
                  onClick={handleActivate}
                  disabled={redirecting}
                  className="w-full bg-primary text-primary-foreground font-semibold py-3 rounded-lg hover:bg-primary/90 disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
                >
                  {redirecting ? <Loader2 className="w-4 h-4 animate-spin" /> : <CreditCard className="w-4 h-4" />}
                  {redirecting ? "Redirecting…" : "Activate Subscription"}
                </button>
              </div>
            )}
          </div>
        )}

        {hasWixSubscription && status === "active" && (
          <div className="rounded-xl border-2 border-green-500/30 bg-green-500/5 p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-green-500/15 rounded-full flex items-center justify-center">
                <PartyPopper className="w-6 h-6 text-green-500" />
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-foreground text-lg">¡Pago confirmado! Suscripción activa</h3>
                <p className="text-sm text-muted-foreground">
                  Tu suscripción está activa y se renovará automáticamente cada mes.
                </p>
              </div>
              <Check className="w-6 h-6 text-green-500" />
            </div>
          </div>
        )}

        {status === "cancelled" && (
          <div className="rounded-xl border border-border bg-card p-6 text-center space-y-3">
            <AlertCircle className="w-8 h-8 text-muted-foreground mx-auto" />
            <div>
              <h3 className="font-bold text-foreground">Subscription Cancelled</h3>
              <p className="text-sm text-muted-foreground">Reactivate your subscription to continue using the platform.</p>
            </div>
            <button
              onClick={handleActivate}
              disabled={redirecting}
              className="bg-primary text-primary-foreground font-semibold px-6 py-2.5 rounded-lg hover:bg-primary/90 disabled:opacity-50 transition-colors"
            >
              {redirecting ? "Redirecting…" : "Reactivate"}
            </button>
          </div>
        )}

        <p className="text-xs text-muted-foreground text-center">
          Payments are processed securely by Base44 Payments. You can cancel or upgrade your plan at any time.
        </p>
      </main>
    </div>
  );
}