import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Loader2, Wallet } from "lucide-react";
import { format } from "date-fns";

const toArray = (r) => (Array.isArray(r) ? r : r?.items || []);

const STATUS = {
  requested: { label: "Solicitada", className: "bg-yellow-500/15 text-yellow-600" },
  processing: { label: "En proceso", className: "bg-blue-500/15 text-blue-600" },
  paid: { label: "Pagada", className: "bg-green-500/15 text-green-600" },
  rejected: { label: "Rechazada", className: "bg-red-500/15 text-red-600" },
};

export default function AdminDriverPayouts({ embedded = false }) {
  const [user, setUser] = useState(null);
  const [busy, setBusy] = useState(null);
  const [refs, setRefs] = useState({});
  const [message, setMessage] = useState("");
  const queryClient = useQueryClient();

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
  }, []);

  const { data: payouts = [], isLoading } = useQuery({
    queryKey: ["adminDriverPayouts"],
    queryFn: async () => toArray(await base44.entities.DriverPayout.list("-created_date", 100)),
    enabled: !!user && user.role === "admin",
  });

  const act = async (payout, action) => {
    setBusy(payout.id);
    setMessage("");
    try {
      const res = await base44.functions.invoke("processDriverPayout", {
        payout_id: payout.id,
        action,
        reference: refs[payout.id] || "",
      });
      if (res?.data?.error) setMessage(res.data.error);
      queryClient.invalidateQueries({ queryKey: ["adminDriverPayouts"] });
    } catch (e) {
      setMessage(e?.response?.data?.error || "No se pudo actualizar la liquidación.");
    } finally {
      setBusy(null);
    }
  };

  if (!user) return <div className="p-8"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>;
  if (user.role !== "admin") return <div className="p-8 text-muted-foreground">Solo administradores.</div>;

  const content = (
    <div className="space-y-4">
      {message && <div className="rounded-lg border border-border bg-muted/50 px-4 py-3 text-sm">{message}</div>}
      {isLoading ? (
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      ) : payouts.length === 0 ? (
        <p className="text-sm text-muted-foreground">No hay solicitudes de liquidación.</p>
      ) : (
        payouts.map((p) => {
          const s = STATUS[p.status] || STATUS.requested;
          const open = p.status === "requested" || p.status === "processing";
          return (
            <Card key={p.id}>
              <CardContent className="p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold text-foreground">{p.driver_name || p.driver_email}</p>
                    <p className="text-xs text-muted-foreground">{p.driver_email}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <p className="text-2xl font-bold text-foreground">${Number(p.amount || 0).toFixed(2)}</p>
                    <Badge className={s.className}>{s.label}</Badge>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">
                  {p.earnings_count || 0} viaje(s)
                  {p.requested_at ? ` · Solicitada ${format(new Date(p.requested_at), "dd/MM/yyyy")}` : ""}
                  {p.paid_at ? ` · Pagada ${format(new Date(p.paid_at), "dd/MM/yyyy")}` : ""}
                  {p.reference ? ` · Ref: ${p.reference}` : ""}
                </p>
                <p className="text-xs text-muted-foreground">
                  Depósito: {p.bank_account_holder || "—"} · {p.bank_account_number ? `•••• ${String(p.bank_account_number).slice(-4)}` : "sin cuenta"} · Routing {p.bank_routing_number || "—"}
                </p>
                {open && (
                  <div className="flex flex-wrap items-center gap-2">
                    <Input
                      placeholder="Referencia de transferencia"
                      value={refs[p.id] || ""}
                      onChange={(e) => setRefs({ ...refs, [p.id]: e.target.value })}
                      className="max-w-xs"
                    />
                    <Button size="sm" onClick={() => act(p, "paid")} disabled={busy === p.id}>
                      Marcar pagada
                    </Button>
                    {p.status === "requested" && (
                      <Button size="sm" variant="secondary" onClick={() => act(p, "processing")} disabled={busy === p.id}>
                        En proceso
                      </Button>
                    )}
                    <Button size="sm" variant="outline" onClick={() => act(p, "rejected")} disabled={busy === p.id}>
                      Rechazar
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })
      )}
    </div>
  );

  if (embedded) return content;

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <Wallet className="w-6 h-6 text-primary" />
          <h1 className="text-2xl font-bold text-foreground">Liquidaciones a conductores</h1>
        </div>
        {content}
      </div>
    </div>
  );
}