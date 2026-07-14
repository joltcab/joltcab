import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { AlertTriangle, Clock, DollarSign, ShieldAlert } from "lucide-react";

const STATS = [
  { key: "incidents", label: "Incidentes Pendientes", icon: AlertTriangle, color: "text-orange-600", bg: "bg-orange-500/10" },
  { key: "payments", label: "Pagos en Revisión", icon: Clock, color: "text-amber-600", bg: "bg-amber-500/10" },
  { key: "payouts", label: "Pagos Pendientes a Conductores", icon: DollarSign, color: "text-blue-600", bg: "bg-blue-500/10" },
  { key: "alerts", label: "Alertas de Conductores", icon: ShieldAlert, color: "text-red-600", bg: "bg-red-500/10" },
];

export default function SupportStats({ counts }) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {STATS.map(s => {
        const Icon = s.icon;
        return (
          <Card key={s.key}>
            <CardContent className="pt-4 pb-4 flex items-center gap-3">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${s.bg}`}>
                <Icon className={`w-5 h-5 ${s.color}`} />
              </div>
              <div>
                <p className="text-2xl font-bold leading-none">{counts[s.key] ?? 0}</p>
                <p className="text-xs text-muted-foreground mt-1">{s.label}</p>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}