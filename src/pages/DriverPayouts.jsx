import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Loader2, Wallet, Building2, CheckCircle2, Clock, XCircle } from "lucide-react";
import { format } from "date-fns";

const toArray = (r) => (Array.isArray(r) ? r : r?.items || []);

const STATUS = {
  requested: { label: "Solicitada", className: "bg-yellow-500/15 text-yellow-600", icon: Clock },
  processing: { label: "En proceso", className: "bg-blue-500/15 text-blue-600", icon: Clock },
  paid: { label: "Pagada", className: "bg-green-500/15 text-green-600", icon: CheckCircle2 },
  rejected: { label: "Rechazada", className: "bg-red-500/15 text-red-600", icon: XCircle },
};

export default function DriverPayouts() {
  const [user, setUser] = useState(null);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const queryClient = useQueryClient();

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {}).finally(() => setLoadingAuth(false));
  }, []);

  const { data: earnings = [] } = useQuery({
    queryKey: ["payoutEarnings", user?.email],
    queryFn: async () => toArray(await base44.entities.DriverEarning.filter(
      { driver_email: user.email, payment_status: "pending" }, "-date", 500
    )),
    enabled: !!user,
  });

  const { data: payouts = [] } = useQuery({
    queryKey: ["driverPayouts", user?.email],
    queryFn: async () => toArray(await base44.entities.DriverPayout.filter(
      { driver_email: user.email }, "-created_date", 50
    )),
    enabled: !!user,
  });

  const { data: profile } = useQuery({
    queryKey: ["payoutProfile", user?.email],
    queryFn: async () => toArray(await base44.entities.DriverProfile.filter({ user_email: user.email }))[0] || null,
    enabled: !!user,
  });

  const available = Math.round(earnings.reduce((s, e) => s + Number(e.total_earnings || 0), 0) * 100) / 100;
  const openPayout = payouts.find((p) => p.status === "requested" || p.status === "processing");
  const hasBank = !!(profile?.bank_account_number && profile?.bank_routing_number);

  const request = async () => {
    setSubmitting(true);
    setMessage("");
    try {
      const res = await base44.functions.invoke("requestDriverPayout", {});
      if (res?.data?.error) setMessage(res.data.error);
      else setMessage("Solicitud enviada. El administrador la procesará.");
      queryClient.invalidateQueries({ queryKey: ["driverPayouts"] });
      queryClient.invalidateQueries({ queryKey: ["payoutEarnings"] });
    } catch (e) {
      setMessage(e?.response?.data?.error || "No se pudo enviar la solicitud.");
    } finally {
      setSubmitting(false);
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
        <Card><CardContent className="p-8 text-muted-foreground">Inicia sesión como conductor para ver tus liquidaciones.</CardContent></Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b border-border bg-card">
        <div className="max-w-4xl mx-auto px-6 py-6 flex items-center gap-4">
          <Link to="/DriverEarnings" className="text-muted-foreground hover:text-foreground">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="w-12 h-12 bg-primary/15 rounded-xl flex items-center justify-center">
            <Wallet className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-foreground">Liquidaciones</h1>
            <p className="text-sm text-muted-foreground mt-0.5">Solicita el pago de tus ganancias</p>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-8 space-y-6">
        {message && (
          <div className="rounded-lg border border-border bg-muted/50 px-4 py-3 text-sm text-foreground">{message}</div>
        )}

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Saldo disponible</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-4xl font-bold text-brand">${available.toFixed(2)}</p>
              <p className="text-sm text-muted-foreground">{earnings.length} viaje(s) pendientes de pago</p>
              <Button
                className="w-full"
                onClick={request}
                disabled={submitting || available <= 0 || !!openPayout || !hasBank}
              >
                {submitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Wallet className="w-4 h-4 mr-2" />}
                Solicitar liquidación
              </Button>
              {openPayout && (
                <p className="text-xs text-muted-foreground">Ya tienes una liquidación en proceso por ${Number(openPayout.amount || 0).toFixed(2)}.</p>
              )}
              {!hasBank && (
                <p className="text-xs text-destructive">Agrega tus datos bancarios en tu perfil para poder solicitar liquidaciones.</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Building2 className="w-4 h-4" /> Cuenta de depósito
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-1 text-sm">
              <p className="text-muted-foreground">Titular</p>
              <p className="font-medium text-foreground">{profile?.bank_account_holder || "No registrado"}</p>
              <p className="text-muted-foreground mt-3">Cuenta</p>
              <p className="font-medium text-foreground">
                {profile?.bank_account_number ? `•••• ${String(profile.bank_account_number).slice(-4)}` : "No registrada"}
              </p>
              <p className="text-muted-foreground mt-3">Routing</p>
              <p className="font-medium text-foreground">{profile?.bank_routing_number || "No registrado"}</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Historial</CardTitle>
          </CardHeader>
          <CardContent>
            {payouts.length === 0 ? (
              <p className="text-sm text-muted-foreground">Todavía no has solicitado liquidaciones.</p>
            ) : (
              <div className="divide-y divide-border">
                {payouts.map((p) => {
                  const s = STATUS[p.status] || STATUS.requested;
                  const Icon = s.icon;
                  return (
                    <div key={p.id} className="py-3 flex items-center justify-between gap-4">
                      <div>
                        <p className="font-medium text-foreground">${Number(p.amount || 0).toFixed(2)}</p>
                        <p className="text-xs text-muted-foreground">
                          {p.earnings_count || 0} viaje(s)
                          {p.requested_at ? ` · ${format(new Date(p.requested_at), "dd/MM/yyyy")}` : ""}
                          {p.reference ? ` · Ref: ${p.reference}` : ""}
                        </p>
                      </div>
                      <Badge className={s.className}><Icon className="w-3 h-3 mr-1" /> {s.label}</Badge>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}