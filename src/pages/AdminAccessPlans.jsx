import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Loader2, Plus, Pencil, Trash2, Users, ShieldCheck } from "lucide-react";
import DriverLoansManager from "@/components/admin/DriverLoansManager";

const toArray = (r) => (Array.isArray(r) ? r : r?.items || []);
const emptyPlan = { name: "", type: "day_pack", price: 0, credits_per_day: 0, description: "", active: true, sort_order: 0 };

const typeLabel = (t) =>
  t === "weekly_subscription" ? "Semanal" : t === "monthly_subscription" ? "Mensual" : "Paquete del día";

export default function AdminAccessPlans({ embedded = false }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [grantOpen, setGrantOpen] = useState(false);
  const [grant, setGrant] = useState({ driver_email: "", mode: "subscription", plan_id: "", days: 7 });
  const [granting, setGranting] = useState(false);
  const queryClient = useQueryClient();

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {}).finally(() => setAuthLoading(false));
  }, []);

  const { data: plans = [] } = useQuery({
    queryKey: ["accessPlansAll"],
    queryFn: async () => toArray(await base44.entities.AccessPlan.list("sort_order", 200)),
    enabled: user?.role === "admin",
  });

  const { data: subs = [] } = useQuery({
    queryKey: ["driverSubsAll"],
    queryFn: async () => toArray(await base44.entities.DriverSubscription.list("-created_date", 500)),
    enabled: user?.role === "admin",
  });

  const { data: passes = [] } = useQuery({
    queryKey: ["driverPassesAll"],
    queryFn: async () => toArray(await base44.entities.DriverDayPass.list("-created_date", 500)),
    enabled: user?.role === "admin",
  });

  const savePlan = async () => {
    setSaving(true);
    try {
      const data = {
        name: editing.name,
        type: editing.type,
        price: Number(editing.price) || 0,
        credits_per_day: Number(editing.credits_per_day) || 0,
        description: editing.description || "",
        active: editing.active !== false,
        sort_order: Number(editing.sort_order) || 0,
      };
      if (editing.id) await base44.entities.AccessPlan.update(editing.id, data);
      else await base44.entities.AccessPlan.create(data);
      await queryClient.invalidateQueries({ queryKey: ["accessPlansAll"] });
      setEditing(null);
    } finally {
      setSaving(false);
    }
  };

  const deletePlan = async (plan) => {
    if (!confirm(`¿Eliminar el plan "${plan.name}"?`)) return;
    await base44.entities.AccessPlan.delete(plan.id);
    await queryClient.invalidateQueries({ queryKey: ["accessPlansAll"] });
  };

  const submitGrant = async () => {
    setGranting(true);
    try {
      await base44.functions.invoke("adminGrantAccess", {
        driver_email: grant.driver_email,
        mode: grant.mode,
        plan_id: grant.plan_id || undefined,
        days: Number(grant.days) || 7,
      });
      await queryClient.invalidateQueries({ queryKey: ["driverSubsAll"] });
      await queryClient.invalidateQueries({ queryKey: ["driverPassesAll"] });
      setGrantOpen(false);
      setGrant({ driver_email: "", mode: "subscription", plan_id: "", days: 7 });
    } finally {
      setGranting(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }
  if (!user || user.role !== "admin") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-6">
        <Card><CardContent className="p-8 text-muted-foreground">Acceso restringido a administradores.</CardContent></Card>
      </div>
    );
  }

  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit",
  }).format(new Date());

  const rows = {};
  subs.forEach((s) => {
    const active = (s.status === "active" || s.status === "trial") &&
      (!s.current_period_end || new Date(s.current_period_end) >= new Date());
    const prev = rows[s.driver_email] || { email: s.driver_email, mode: "—", status: "—", remaining: null, active: false };
    if (active) rows[s.driver_email] = { ...prev, mode: "Suscripción", status: s.status, active: true };
    else if (!prev.active) rows[s.driver_email] = { ...prev, mode: "Suscripción", status: s.status };
  });
  passes.filter((p) => p.date === today).forEach((p) => {
    const prev = rows[p.driver_email] || { email: p.driver_email, mode: "—", status: "—", remaining: 0, active: false };
    const rem = (prev.remaining || 0) + (p.status === "active" ? (p.credits_remaining || 0) : 0);
    rows[p.driver_email] = {
      ...prev,
      mode: prev.mode === "—" ? "Paquete del día" : prev.mode,
      remaining: rem,
      active: prev.active || (p.status === "active" && (p.credits_remaining || 0) > 0),
    };
  });
  const driverRows = Object.values(rows);

  return (
    <div className={embedded ? "" : "min-h-screen bg-background"}>
      {!embedded && (
      <div className="border-b border-border bg-card">
        <div className="max-w-6xl mx-auto px-6 py-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link to="/AdminPanel" className="text-muted-foreground hover:text-foreground">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div className="w-12 h-12 bg-primary/15 rounded-xl flex items-center justify-center">
              <ShieldCheck className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-foreground">Planes de Acceso</h1>
              <p className="text-sm text-muted-foreground mt-0.5">Precios, límites y estado de acceso de los conductores</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setGrantOpen(true)}>
              <Users className="w-4 h-4 mr-2" /> Conceder acceso
            </Button>
            <Button onClick={() => setEditing({ ...emptyPlan })}>
              <Plus className="w-4 h-4 mr-2" /> Nuevo plan
            </Button>
          </div>
        </div>
      </div>
      )}

      <div className="max-w-6xl mx-auto px-6 py-8 space-y-8">
        <div>
          <h2 className="text-lg font-semibold text-foreground mb-3">Planes</h2>
          <div className="grid md:grid-cols-3 gap-4">
            {plans.map((plan) => (
              <Card key={plan.id}>
                <CardContent className="p-5 flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-foreground">{plan.name}</p>
                    <Badge variant={plan.active ? "default" : "secondary"}>{plan.active ? "Activo" : "Inactivo"}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{typeLabel(plan.type)}</p>
                  <p className="text-2xl font-bold text-foreground">${Number(plan.price || 0).toFixed(2)}</p>
                  {plan.type === "day_pack" && (
                    <p className="text-sm text-muted-foreground">{plan.credits_per_day} carreras/día</p>
                  )}
                  <div className="flex gap-2 mt-2">
                    <Button size="sm" variant="outline" onClick={() => setEditing({ ...plan })}>
                      <Pencil className="w-4 h-4" />
                    </Button>
                    <Button size="sm" variant="outline" className="text-red-600" onClick={() => deletePlan(plan)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
            {plans.length === 0 && (
              <Card><CardContent className="p-6 text-muted-foreground">No hay planes. Crea el primero.</CardContent></Card>
            )}
          </div>
        </div>

        <div>
          <h2 className="text-lg font-semibold text-foreground mb-3">Acceso de conductores</h2>
          <Card>
            <CardContent className="p-0">
              {driverRows.length === 0 ? (
                <p className="p-6 text-muted-foreground">Aún no hay registros de acceso.</p>
              ) : (
                <div className="divide-y divide-border">
                  {driverRows.map((r) => (
                    <div key={r.email} className="px-6 py-3 flex flex-wrap items-center gap-3 text-sm">
                      <span className="font-medium text-foreground flex-1 truncate">{r.email}</span>
                      <span className="text-muted-foreground">{r.mode}</span>
                      <span className="text-muted-foreground capitalize">{r.status}</span>
                      {r.remaining != null && (
                        <span className="text-muted-foreground">{r.remaining} carreras</span>
                      )}
                      <Badge className={r.active ? "bg-green-500/15 text-green-600" : "bg-gray-500/15 text-gray-600"}>
                        {r.active ? "Activo" : "Sin acceso"}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <DriverLoansManager />
      </div>

      {/* Plan dialog */}
      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing?.id ? "Editar plan" : "Nuevo plan"}</DialogTitle>
          </DialogHeader>
          {editing && (
            <div className="space-y-4">
              <div>
                <Label>Nombre</Label>
                <Input value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
              </div>
              <div>
                <Label>Tipo</Label>
                <Select value={editing.type} onValueChange={(v) => setEditing({ ...editing, type: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="weekly_subscription">Suscripción semanal</SelectItem>
                    <SelectItem value="monthly_subscription">Suscripción mensual</SelectItem>
                    <SelectItem value="day_pack">Paquete del día</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Precio (USD)</Label>
                  <Input type="number" value={editing.price} onChange={(e) => setEditing({ ...editing, price: e.target.value })} />
                </div>
                <div>
                  <Label>Carreras por día</Label>
                  <Input type="number" value={editing.credits_per_day} onChange={(e) => setEditing({ ...editing, credits_per_day: e.target.value })} />
                </div>
              </div>
              <div>
                <Label>Descripción</Label>
                <Input value={editing.description || ""} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
              </div>
              <label className="flex items-center gap-2 text-sm text-foreground">
                <input type="checkbox" checked={editing.active !== false} onChange={(e) => setEditing({ ...editing, active: e.target.checked })} />
                Activo (disponible para compra)
              </label>
              <div className="flex justify-end gap-3 pt-2">
                <Button variant="outline" onClick={() => setEditing(null)}>Cancelar</Button>
                <Button onClick={savePlan} disabled={saving || !editing.name}>
                  {saving ? "Guardando…" : "Guardar"}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Grant dialog */}
      <Dialog open={grantOpen} onOpenChange={setGrantOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Conceder acceso manual</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Email del conductor</Label>
              <Input value={grant.driver_email} onChange={(e) => setGrant({ ...grant, driver_email: e.target.value })} placeholder="conductor@correo.com" />
            </div>
            <div>
              <Label>Modalidad</Label>
              <Select value={grant.mode} onValueChange={(v) => setGrant({ ...grant, mode: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="subscription">Suscripción</SelectItem>
                  <SelectItem value="day_pass">Paquete del día</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Plan</Label>
              <Select value={grant.plan_id} onValueChange={(v) => setGrant({ ...grant, plan_id: v })}>
                <SelectTrigger><SelectValue placeholder="Selecciona un plan" /></SelectTrigger>
                <SelectContent>
                  {plans.map((p) => (
                    <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {grant.mode === "subscription" && (
              <div>
                <Label>Días de acceso</Label>
                <Input type="number" value={grant.days} onChange={(e) => setGrant({ ...grant, days: e.target.value })} />
              </div>
            )}
            <div className="flex justify-end gap-3 pt-2">
              <Button variant="outline" onClick={() => setGrantOpen(false)}>Cancelar</Button>
              <Button onClick={submitGrant} disabled={granting || !grant.driver_email}>
                {granting ? "Guardando…" : "Conceder"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}