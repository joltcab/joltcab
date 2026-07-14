import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ShieldAlert, Inbox } from "lucide-react";

function getAlertType(d) {
  if (d.device_verification_required) return { label: "Re-verificación de Dispositivo", style: "bg-red-500/10 text-red-600 border-red-500/30" };
  if (d.registration_status === "rejected") return { label: "Registro Rechazado", style: "bg-red-500/10 text-red-600 border-red-500/30" };
  if (d.background_check_status === "rejected") return { label: "Antecedentes Rechazados", style: "bg-orange-500/10 text-orange-600 border-orange-500/30" };
  return { label: "Alerta", style: "bg-amber-500/10 text-amber-600 border-amber-500/30" };
}

const STATUS_LABELS = {
  pending_validation: "Validación Pendiente", pending_identity: "Identidad Pendiente",
  pending_proof_of_address: "Comprobante Pendiente", pending_approval: "Aprobación Pendiente",
  active: "Activo", rejected: "Rechazado", deregistered: "Desregistrado",
};

export default function DriverAlerts({ drivers }) {
  return (
    <Card className="flex flex-col h-full">
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-red-600" />
          Alertas Críticas de Conductores
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-1 overflow-auto max-h-[420px] space-y-2">
        {drivers.length === 0 ? (
          <div className="text-center text-muted-foreground py-8 text-sm">
            <Inbox className="w-8 h-8 mx-auto mb-2 opacity-40" />
            No hay alertas de conductores.
          </div>
        ) : drivers.map(d => {
          const alert = getAlertType(d);
          return (
            <div key={d.id} className="border rounded-lg p-3 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium truncate">{d.full_name || d.user_email}</span>
                <Badge variant="outline" className={`text-xs ${alert.style}`}>{alert.label}</Badge>
              </div>
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span className="truncate">{d.user_email}</span>
                <span>{STATUS_LABELS[d.registration_status] || d.registration_status}</span>
              </div>
              {d.vehicle_plate && <p className="text-xs text-muted-foreground">Placa: {d.vehicle_plate}</p>}
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}