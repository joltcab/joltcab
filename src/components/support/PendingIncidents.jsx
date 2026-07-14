import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertOctagon, Inbox } from "lucide-react";

const INCIDENT_LABELS = {
  safety: "Seguridad", accident: "Accidente", driver_behavior: "Comportamiento",
  vehicle_damage: "Daño Vehicular", route_deviation: "Desvío de Ruta",
  payment_dispute: "Disputa de Pago", harassment: "Acoso", other: "Otro",
};

const SEVERITY_STYLES = {
  critical: "bg-red-500/10 text-red-600 border-red-500/30",
  high: "bg-orange-500/10 text-orange-600 border-orange-500/30",
  medium: "bg-amber-500/10 text-amber-600 border-amber-500/30",
  low: "bg-blue-500/10 text-blue-600 border-blue-500/30",
};

export default function PendingIncidents({ incidents }) {
  return (
    <Card className="flex flex-col h-full">
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <AlertOctagon className="w-4 h-4 text-orange-600" />
          Incidentes Pendientes
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-1 overflow-auto max-h-[420px] space-y-2">
        {incidents.length === 0 ? (
          <div className="text-center text-muted-foreground py-8 text-sm">
            <Inbox className="w-8 h-8 mx-auto mb-2 opacity-40" />
            No hay incidentes pendientes.
          </div>
        ) : incidents.map(inc => (
          <div key={inc.id} className="border rounded-lg p-3 space-y-1.5 hover:bg-muted/30 transition-colors">
            <div className="flex items-center justify-between gap-2">
              <Badge variant="outline" className="text-xs">{INCIDENT_LABELS[inc.incident_type] || inc.incident_type}</Badge>
              <Badge variant="outline" className={`text-xs ${SEVERITY_STYLES[inc.severity] || ""}`}>
                {inc.severity}
              </Badge>
            </div>
            <p className="text-sm line-clamp-2">{inc.description}</p>
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span className="truncate">{inc.user_email}</span>
              <span>{inc.status === "submitted" ? "Enviado" : inc.status === "under_review" ? "En Revisión" : "Investigando"}</span>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}