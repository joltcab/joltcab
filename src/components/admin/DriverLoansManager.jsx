import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { HandCoins } from "lucide-react";

const toArray = (r) => (Array.isArray(r) ? r : r?.items || []);
const money = (n) => `$${Number(n || 0).toFixed(2)}`;

export default function DriverLoansManager() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({ max_loan_amount: 500, max_active_loans: 3, withholding_percentage: 100 });
  const [saving, setSaving] = useState(false);

  const { data: settingsRow } = useQuery({
    queryKey: ["loanSettingsAdmin"],
    queryFn: async () => toArray(await base44.entities.DriverLoanSettings.list("-created_date", 1))[0] || null,
  });

  useEffect(() => {
    if (settingsRow) {
      setForm({
        max_loan_amount: settingsRow.max_loan_amount ?? 500,
        max_active_loans: settingsRow.max_active_loans ?? 3,
        withholding_percentage: settingsRow.withholding_percentage ?? 100,
      });
    }
  }, [settingsRow]);

  const { data: loans = [] } = useQuery({
    queryKey: ["allDriverLoans"],
    queryFn: async () => toArray(await base44.entities.DriverLoan.list("-created_date", 300)),
  });

  const save = async () => {
    setSaving(true);
    try {
      const data = {
        max_loan_amount: Number(form.max_loan_amount) || 0,
        max_active_loans: Number(form.max_active_loans) || 0,
        withholding_percentage: Number(form.withholding_percentage) || 0,
      };
      if (settingsRow) await base44.entities.DriverLoanSettings.update(settingsRow.id, data);
      else await base44.entities.DriverLoanSettings.create(data);
      await queryClient.invalidateQueries({ queryKey: ["loanSettingsAdmin"] });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <h2 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2">
        <HandCoins className="w-5 h-5 text-primary" /> Préstamos entre conductores
      </h2>

      <Card className="mb-4">
        <CardHeader><CardTitle className="text-base">Límites de seguridad</CardTitle></CardHeader>
        <CardContent className="grid md:grid-cols-3 gap-3">
          <div>
            <Label>Monto máximo por préstamo (USD)</Label>
            <Input type="number" value={form.max_loan_amount} onChange={(e) => setForm({ ...form, max_loan_amount: e.target.value })} />
          </div>
          <div>
            <Label>Préstamos activos máx. por conductor</Label>
            <Input type="number" value={form.max_active_loans} onChange={(e) => setForm({ ...form, max_active_loans: e.target.value })} />
          </div>
          <div>
            <Label>% retenido por liquidación</Label>
            <Input type="number" value={form.withholding_percentage} onChange={(e) => setForm({ ...form, withholding_percentage: e.target.value })} />
          </div>
          <div className="md:col-span-3">
            <Button onClick={save} disabled={saving}>{saving ? "Guardando…" : "Guardar límites"}</Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          {loans.length === 0 ? (
            <p className="p-6 text-muted-foreground">Aún no hay préstamos.</p>
          ) : (
            <div className="divide-y divide-border">
              {loans.map((l) => {
                const outstanding = Math.max(0, (l.amount || 0) - (l.amount_repaid || 0));
                return (
                  <div key={l.id} className="px-6 py-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                    <span className="text-foreground">{l.lender_name || l.lender_email} → {l.borrower_name || l.borrower_email}</span>
                    <span className="text-muted-foreground">{money(l.amount)}</span>
                    <span className="text-muted-foreground">Reembolsado {money(l.amount_repaid)}</span>
                    <span className="text-muted-foreground">Pendiente {money(outstanding)}</span>
                    <Badge className={l.status === "settled" ? "bg-gray-500/15 text-gray-600" : "bg-green-500/15 text-green-600"}>
                      {l.status === "settled" ? "Saldado" : "Activo"}
                    </Badge>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}