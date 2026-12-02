import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft, Loader2, CheckCircle2, Car, CalendarDays, CreditCard, ShieldCheck, Clock
} from "lucide-react";
import { format } from "date-fns";

const toArray = (r) => (Array.isArray(r) ? r : r?.items || []);

export default function DriverAccess() {
  const [user, setUser] = useState(null);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [buying, setBuying] = useState(null);
  const [message, setMessage] = useState("");
  const queryClient = useQueryClient();

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {}).finally(() => setLoadingAuth(false));
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const checkout = params.get("checkout");
    const sessionId = params.get("session_id");
    if (checkout === "success" && sessionId) {
      setMessage("Confirmando tu pago…");
      base44.functions.invoke("confirmAccessCheckout", { session_id: sessionId })
        .then(() => {
          setMessage("Pago confirmado. Tu acceso se está activando.");
          queryClient.invalidateQueries({ queryKey: ["driverAccess"] });
        })
        .catch(() => setMessage("No pudimos confirmar el pago todavía. Actualiza en unos segundos."))
        .finally(() => window.history.replaceState({}, "", "/DriverAccess"));
    } else if (checkout === "cancel") {
      setMessage("Pago cancelado.");
      window.history.replaceState({}, "", "/DriverAccess");
    }
  }, [queryClient]);

  const { data: access, isLoading: accessLoading } = useQuery({
    queryKey: ["driverAccess", user?.email],
    queryFn: async () => (await base44.functions.invoke("checkDriverAccess", {})).data,
    enabled: !!user,
  });

  const { data: plans = [] } = useQuery({
    queryKey: ["accessPlans"],
    queryFn: async () => toArray(await base44.entities.AccessPlan.filter({ active: true }, "sort_order", 50)),
    enabled: !!user,
  });

  const buy = async (plan) => {
    setBuying(plan.id);
    setMessage("");
    try {
      const res = await base44.functions.invoke("createAccessCheckout", { plan_id: plan.id });
      if (res?.data?.url) window.location.href = res.data.url;
      else setMessage(res?.data?.error || "No se pudo iniciar el pago.");
    } catch (e) {
      setMessage(e?.response?.data?.error || "No se pudo iniciar el pago.");
    } finally {
      setBuying(null);
    }
  };

  if (loadingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }
  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-6">
        <Card><CardContent className="p-8 text-muted-foreground">Inicia sesión como conductor para gestionar tu acceso.</CardContent></Card>
      </div>
    );
  }

  const subs = plans.filter((p) => p.type !== "day_pack");
  const packs = plans.filter((p) => p.type === "day_pack");
  const fmtMoney = (n) => `$${Number(n || 0).toFixed(2)}`;

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b border-border bg-card">
        <div className="max-w-5xl mx-auto px-6 py-6 flex items-center gap-4">
          <Link to="/DriverPayments" className="text-muted-foreground hover:text-foreground">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="w-12 h-12 bg-primary/15 rounded-xl flex items-center justify-center">
            <ShieldCheck className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-foreground">Acceso de Conductor</h1>
            <p className="text-sm text-muted-foreground mt-0.5">Suscripción o paquete del día para trabajar</p>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-8 space-y-8">
        {message && (
          <div className="rounded-lg border border-border bg-muted/50 px-4 py-3 text-sm text-foreground">{message}</div>
        )}

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-primary" /> Tu acceso actual
            </CardTitle>
          </CardHeader>
          <CardContent>
            {accessLoading ? (
              <div className="flex items-center gap-2 text-muted-foreground">
                <Loader2 className="w-4 h-4 animate-spin" /> Cargando…
              </div>
            ) : access?.hasAccess ? (
              <div className="flex flex-wrap items-center gap-3">
                <Badge className="bg-green-500/15 text-green-600">Activo</Badge>
                {access.mode === "subscription" ? (
                  <>
                    <span className="text-sm text-foreground">
                      {access.subscription?.plan_name || "Suscripción"} · {access.subscription?.status}
                    </span>
                    {access.subscription?.current_period_end && (
                      <span className="text-sm text-muted-foreground">
                        Vence {format(new Date(access.subscription.current_period_end), "dd/MM/yyyy")}
                      </span>
                    )}
                  </>
                ) : (
                  <span className="text-sm text-foreground">
                    Paquete del día · {access.credits_remaining} carreras restantes
                  </span>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2 text-amber-600">
                <Clock className="w-4 h-4" /> Sin acceso activo. Compra una suscripción o un paquete para ponerte en línea.
              </div>
            )}
          </CardContent>
        </Card>

        {subs.length > 0 && (
          <div>
            <h2 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2">
              <CalendarDays className="w-5 h-5 text-primary" /> Suscripciones
            </h2>
            <div className="grid md:grid-cols-2 gap-4">
              {subs.map((plan) => (
                <Card key={plan.id}>
                  <CardContent className="p-6 flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                      <p className="font-semibold text-foreground">{plan.name}</p>
                      <Badge variant="secondary">
                        {plan.type === "weekly_subscription" ? "Semanal" : "Mensual"}
                      </Badge>
                    </div>
                    <p className="text-3xl font-bold text-foreground">
                      {fmtMoney(plan.price)}
                      <span className="text-base font-normal text-muted-foreground">
                        /{plan.type === "weekly_subscription" ? "semana" : "mes"}
                      </span>
                    </p>
                    {plan.description && <p className="text-sm text-muted-foreground">{plan.description}</p>}
                    <Button onClick={() => buy(plan)} disabled={buying === plan.id} className="mt-2">
                      {buying === plan.id ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <CreditCard className="w-4 h-4 mr-2" />}
                      Suscribirme
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {packs.length > 0 && (
          <div>
            <h2 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2">
              <Car className="w-5 h-5 text-primary" /> Paquetes del día
            </h2>
            <div className="grid md:grid-cols-3 gap-4">
              {packs.map((plan) => (
                <Card key={plan.id}>
                  <CardContent className="p-6 flex flex-col gap-3">
                    <p className="font-semibold text-foreground">{plan.name}</p>
                    <p className="text-sm text-muted-foreground">{plan.credits_per_day} carreras hoy</p>
                    <p className="text-2xl font-bold text-foreground">{fmtMoney(plan.price)}</p>
                    <p className="text-xs text-muted-foreground">Las carreras no usadas vencen al final del día.</p>
                    <Button onClick={() => buy(plan)} disabled={buying === plan.id} className="mt-auto">
                      {buying === plan.id ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <CreditCard className="w-4 h-4 mr-2" />}
                      Recargar
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {plans.length === 0 && (
          <Card>
            <CardContent className="p-8 text-center text-muted-foreground">
              No hay planes disponibles. Contacta al administrador.
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}