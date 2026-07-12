import React from "react";
import { DollarSign, Wallet, Users, TrendingUp } from "lucide-react";

export default function RepStats({ rep }) {
  const stats = [
    { label: "Total ganado", value: `$${(rep.total_earned || 0).toFixed(2)}`, icon: DollarSign, color: "text-green-500" },
    { label: "Balance disponible", value: `$${(rep.available_balance || 0).toFixed(2)}`, icon: Wallet, color: "text-primary" },
    { label: "Referidos activos", value: rep.active_referrals || 0, icon: Users, color: "text-blue-500" },
    { label: "Total referidos", value: rep.total_referrals || 0, icon: TrendingUp, color: "text-purple-500" }
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat, i) => {
        const Icon = stat.icon;
        return (
          <div key={i} className="bg-card border border-border rounded-xl p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">{stat.label}</span>
              <Icon className={`w-4 h-4 ${stat.color}`} />
            </div>
            <p className="text-xl font-bold text-foreground">{stat.value}</p>
          </div>
        );
      })}
    </div>
  );
}