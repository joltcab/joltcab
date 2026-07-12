import React from "react";
import { Building2, User, Truck, Headphones } from "lucide-react";

const typeConfig = {
  company: { label: "Empresa", icon: Building2, color: "text-primary bg-primary/10" },
  driver: { label: "Conductor", icon: Truck, color: "text-blue-500 bg-blue-500/10" },
  user: { label: "Usuario", icon: User, color: "text-purple-500 bg-purple-500/10" },
  dispatcher: { label: "Dispatcher", icon: Headphones, color: "text-green-500 bg-green-500/10" }
};

const statusConfig = {
  pending: { label: "Pendiente", color: "bg-yellow-500/15 text-yellow-600 dark:text-yellow-400" },
  active: { label: "Activo", color: "bg-green-500/15 text-green-600 dark:text-green-400" },
  converted: { label: "Convertido", color: "bg-blue-500/15 text-blue-600 dark:text-blue-400" },
  expired: { label: "Expirado", color: "bg-muted text-muted-foreground" },
  cancelled: { label: "Cancelado", color: "bg-red-500/15 text-red-600 dark:text-red-400" }
};

export default function ReferralList({ referrals }) {
  if (!referrals || referrals.length === 0) {
    return (
      <div className="bg-card border border-border rounded-xl p-8 text-center">
        <p className="text-muted-foreground text-sm">Aún no tienes referidos. Comparte tu código para empezar a ganar comisiones.</p>
      </div>
    );
  }

  return (
    <div className="bg-card border border-border rounded-xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 border-b border-border">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">Tipo</th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">Referido</th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden md:table-cell">Empresa</th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">Comisión</th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden sm:table-cell">Viajes</th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">Estado</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {referrals.map((ref) => {
              const type = typeConfig[ref.referral_type] || typeConfig.user;
              const status = statusConfig[ref.status] || statusConfig.pending;
              const TypeIcon = type.icon;
              return (
                <tr key={ref.id} className="hover:bg-muted/30">
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center gap-1.5 text-xs px-2 py-1 rounded-full font-medium ${type.color}`}>
                      <TypeIcon className="w-3 h-3" /> {type.label}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-foreground">{ref.referred_name || "—"}</p>
                    <p className="text-xs text-muted-foreground">{ref.referred_email}</p>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell text-muted-foreground">
                    {ref.tenant_name || "—"}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-green-500">${(ref.total_commission_earned || 0).toFixed(2)}</p>
                    <p className="text-xs text-muted-foreground">{((ref.commission_rate || 0) * 100).toFixed(1)}%</p>
                  </td>
                  <td className="px-4 py-3 hidden sm:table-cell text-muted-foreground">
                    {ref.total_rides_attributed || 0}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${status.color}`}>
                      {status.label}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}