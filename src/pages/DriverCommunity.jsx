import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Loader2, Search, HandCoins, Wallet, ArrowDownLeft, ArrowUpRight, Users } from "lucide-react";
import { format } from "date-fns";

const toArray = (r) => (Array.isArray(r) ? r : r?.items || []);
const money = (n) => `$${Number(n || 0).toFixed(2)}`;
const fmtDate = (d) => (d ? format(new Date(d), "dd/MM/yyyy") : "—");

export default function DriverCommunity() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [tab, setTab] = useState("lend");
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [selected, setSelected] = useState(null);
  const [amount, setAmount] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState("");
  const queryClient = useQueryClient();

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {}).finally(() => setAuthLoading(false));
  }, []);

  const { data: wallet } = useQuery({
    queryKey: ["wallet", user?.email],
    queryFn: async () => toArray(await base44.entities.Wallet.filter({ user_email: user.email }))[0] || null,
    enabled: !!user,
  });
  const { data: settings } = useQuery({
    queryKey: ["loanSettings"],
    queryFn: async () => toArray(await base44.entities.DriverLoanSettings.list("-created_date", 1))[0] || null,
    enabled: !!user,
  });
  const { data: lent = [] } = useQuery({
    queryKey: ["loansLent", user?.email],
    queryFn: async () => toArray(await base44.entities.DriverLoan.filter({ lender_email: user.email }, "-created_date", 100)),
    enabled: !!user,
  });
  const { data: borrowed = [] } = useQuery({
    queryKey: ["loansBorrowed", user?.email],
    queryFn: async () => toArray(await base44.entities.DriverLoan.filter({ borrower_email: user.email }, "-created_date", 100)),
    enabled: !!user,
  });
  const { data: repayments = [] } = useQuery({
    queryKey: ["loanRepayments", user?.email],
    queryFn: async () => {
      const a = toArray(await base44.entities.DriverLoanRepayment.filter({ lender_email: user.email }, "-created_date", 200));
      const b = toArray(await base44.entities.DriverLoanRepayment.filter({ borrower_email: user.email }, "-created_date", 200));
      const map = new Map();
      [...a, ...b].forEach((r) => map.set(r.id, r));
      return [...map.values()].sort((x, y) => new Date(y.created_date) - new Date(x.created_date));
    },
    enabled: !!user,
  });

  const search = async () => {
    if (query.trim().length < 3) return;
    setSearching(true);
    setResults([]);
    setSelected(null);
    setMessage("");
    try {
      const res = await base44.functions.invoke("searchDriverDirectory", { query });
      setResults(res?.data?.results || []);
    } catch (e) {
      setMessage("No se pudo buscar. Intenta de nuevo.");
    } finally {
      setSearching(false);
    }
  };

  const lend = async () => {
    if (!selected || !(Number(amount) > 0) || !accepted) return;
    setSending(true);
    setMessage("");
    try {
      await base44.functions.invoke("driverLoanTransfer", {
        borrower_email: selected.email,
        amount: Number(amount),
        accepted_terms: true,
      });
      setMessage("Préstamo enviado correctamente.");
      setSelected(null);
      setAmount("");
      setAccepted(false);
      setResults([]);
      setQuery("");
      queryClient.invalidateQueries({ queryKey: ["wallet"] });
      queryClient.invalidateQueries({ queryKey: ["loansLent"] });
      queryClient.invalidateQueries({ queryKey: ["loanRepayments"] });
    } catch (e) {
      setMessage(e?.response?.data?.error || "No se pudo enviar el préstamo.");
    } finally {
      setSending(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }
  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-6">
        <Card><CardContent className="p-8 text-muted-foreground">Inicia sesión como conductor para usar la comunidad.</CardContent></Card>
      </div>
    );
  }

  const allLoans = [...lent, ...borrowed].sort((a, b) => new Date(b.created_date) - new Date(a.created_date));
  const maxLoan = settings?.max_loan_amount ?? 500;

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b border-border bg-card">
        <div className="max-w-5xl mx-auto px-6 py-6 flex items-center gap-4">
          <Link to="/DriverPayments" className="text-muted-foreground hover:text-foreground">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="w-12 h-12 bg-primary/15 rounded-xl flex items-center justify-center">
            <Users className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-foreground">Comunidad de Conductores</h1>
            <p className="text-sm text-muted-foreground mt-0.5">Préstamos entre conductores con reembolso automático</p>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-8 space-y-6">
        {message && (
          <div className="rounded-lg border border-border bg-muted/50 px-4 py-3 text-sm text-foreground">{message}</div>
        )}

        <Card>
          <CardContent className="p-6 flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Saldo en tu cartera</p>
              <p className="text-3xl font-bold text-foreground">{money(wallet?.balance)}</p>
            </div>
            <Wallet className="w-8 h-8 text-primary" />
          </CardContent>
        </Card>

        <div className="flex gap-2">
          <Button variant={tab === "lend" ? "default" : "outline"} onClick={() => setTab("lend")}>
            <HandCoins className="w-4 h-4 mr-2" /> Prestar
          </Button>
          <Button variant={tab === "loans" ? "default" : "outline"} onClick={() => setTab("loans")}>
            <Users className="w-4 h-4 mr-2" /> Mis préstamos
          </Button>
        </div>

        {tab === "lend" ? (
          <Card>
            <CardHeader><CardTitle>Prestar a otro conductor</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Buscar conductor (nombre, correo o teléfono)</Label>
                <div className="flex gap-2 mt-1">
                  <Input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="mínimo 3 caracteres"
                    onKeyDown={(e) => e.key === "Enter" && search()}
                  />
                  <Button variant="outline" onClick={search} disabled={searching}>
                    {searching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                  </Button>
                </div>
              </div>

              {results.length > 0 && (
                <div className="space-y-2">
                  {results.map((r) => (
                    <button
                      key={r.email}
                      type="button"
                      onClick={() => setSelected(r)}
                      className={`w-full text-left px-3 py-2 rounded-lg border ${selected?.email === r.email ? "border-primary bg-primary/10" : "border-border"}`}
                    >
                      <p className="font-medium text-foreground">{r.name}</p>
                      <p className="text-xs text-muted-foreground">{r.email}{r.phone ? ` · ${r.phone}` : ""}</p>
                    </button>
                  ))}
                </div>
              )}

              {selected && (
                <>
                  <div>
                    <Label>Monto a prestar (máx. {money(maxLoan)})</Label>
                    <Input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" min="1" />
                  </div>
                  <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-700 dark:text-amber-300">
                    Los préstamos entre conductores son acuerdos privados entre ellos. JoltCab provee la transferencia, la retención automática sobre las ganancias generadas DENTRO de la plataforma y el registro, pero no es parte del acuerdo ni garantiza la devolución.
                  </div>
                  <label className="flex items-start gap-2 text-sm text-foreground">
                    <input type="checkbox" checked={accepted} onChange={(e) => setAccepted(e.target.checked)} className="mt-1" />
                    Autorizo expresamente esta transferencia y acepto el aviso legal.
                  </label>
                  <Button onClick={lend} disabled={sending || !accepted || !(Number(amount) > 0)}>
                    {sending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <HandCoins className="w-4 h-4 mr-2" />}
                    Confirmar préstamo
                  </Button>
                </>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {allLoans.length === 0 ? (
              <Card><CardContent className="p-8 text-center text-muted-foreground">No tienes préstamos todavía.</CardContent></Card>
            ) : allLoans.map((loan) => {
              const isLender = loan.lender_email === user.email;
              const outstanding = Math.max(0, (loan.amount || 0) - (loan.amount_repaid || 0));
              const loanRepays = repayments.filter((r) => r.loan_id === loan.id);
              return (
                <Card key={loan.id}>
                  <CardContent className="p-5 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        {isLender ? <ArrowUpRight className="w-4 h-4 text-green-600" /> : <ArrowDownLeft className="w-4 h-4 text-red-600" />}
                        <p className="font-medium text-foreground">
                          {isLender ? `Prestaste a ${loan.borrower_name || loan.borrower_email}` : `Recibiste de ${loan.lender_name || loan.lender_email}`}
                        </p>
                      </div>
                      <Badge variant={loan.status === "settled" ? "secondary" : "default"}>
                        {loan.status === "settled" ? "Saldado" : "Activo"}
                      </Badge>
                    </div>
                    <div className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
                      <span className="text-muted-foreground">Monto: <span className="text-foreground">{money(loan.amount)}</span></span>
                      <span className="text-muted-foreground">Reembolsado: <span className="text-foreground">{money(loan.amount_repaid)}</span></span>
                      <span className="text-muted-foreground">Pendiente: <span className="text-foreground">{money(outstanding)}</span></span>
                      <span className="text-muted-foreground">{fmtDate(loan.created_date)}</span>
                    </div>
                    {loanRepays.length > 0 && (
                      <div className="mt-2 border-t border-border pt-2 space-y-1">
                        <p className="text-xs font-medium text-muted-foreground">Movimientos</p>
                        {loanRepays.map((r) => (
                          <div key={r.id} className="flex items-center justify-between text-xs">
                            <span className="text-muted-foreground">{fmtDate(r.created_date)} · {r.note}</span>
                            <span className="text-foreground font-medium">{money(r.amount)}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}