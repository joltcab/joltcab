import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Building2, Users, DollarSign, TrendingUp, Activity, CreditCard } from "lucide-react";

function KpiCard({ icon: Icon, label, value, sublabel, accent }) {
  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">{label}</p>
            <p className="text-2xl font-bold text-foreground mt-1">{value}</p>
            {sublabel && <p className="text-xs text-muted-foreground mt-0.5">{sublabel}</p>}
          </div>
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${accent}`}>
            <Icon className="w-6 h-6" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function PlatformOverview({ tenants, subscriptions }) {
  const activeTenants = tenants.filter(t => t.status === "active");
  const trialTenants = tenants.filter(t => t.status === "trial");
  const totalBaseFees = subscriptions.filter(s => s.status === "active" || s.status === "trial")
    .reduce((sum, s) => sum + (s.pricing_model ? 90 : 0), 0);

  const monthlyRecurring = subscriptions
    .filter(s => s.status === "active" || s.status === "trial")
    .reduce((sum, s) => {
      const base = 90; // base fee
      let usage = 0;
      if (s.pricing_model === "per_driver") {
        usage = (s.period_active_drivers || 0) * 25;
      } else if (s.pricing_model === "flat_fleet") {
        usage = 899;
      } else if (s.pricing_model === "commission") {
        usage = s.period_commission_earned || 0;
      }
      return sum + base + usage;
    }, 0);

  const totalDrivers = subscriptions.reduce((sum, s) => sum + (s.period_active_drivers || 0), 0);
  const totalRides = subscriptions.reduce((sum, s) => sum + (s.period_rides || 0), 0);
  const totalCommission = subscriptions.reduce((sum, s) => sum + (s.period_commission_earned || 0), 0);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          icon={Building2}
          label="Total Tenants"
          value={tenants.length}
          sublabel={`${activeTenants.length} active · ${trialTenants.length} trial`}
          accent="bg-primary/15 text-primary"
        />
        <KpiCard
          icon={Users}
          label="Active Drivers"
          value={totalDrivers}
          sublabel="Across all tenants"
          accent="bg-blue-500/15 text-blue-500"
        />
        <KpiCard
          icon={Activity}
          label="Rides This Period"
          value={totalRides.toLocaleString()}
          sublabel="All tenants combined"
          accent="bg-green-500/15 text-green-500"
        />
        <KpiCard
          icon={DollarSign}
          label="Est. Monthly Revenue"
          value={`$${monthlyRecurring.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`}
          sublabel="Base fees + usage"
          accent="bg-primary/15 text-primary"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-2 mb-3">
              <CreditCard className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm font-medium text-foreground">Revenue Breakdown</span>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Base fees ($90/tenant)</span>
                <span className="font-semibold">${(activeTenants.length + trialTenants.length) * 90}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Per-driver usage</span>
                <span className="font-semibold">
                  ${subscriptions.filter(s => s.pricing_model === "per_driver").reduce((sum, s) => sum + (s.period_active_drivers || 0) * 25, 0)}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Flat fleet plans</span>
                <span className="font-semibold">
                  ${subscriptions.filter(s => s.pricing_model === "flat_fleet" && (s.status === "active" || s.status === "trial")).length * 899}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Commission earnings</span>
                <span className="font-semibold">${totalCommission.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-border">
                <span className="font-semibold text-foreground">Total MRR</span>
                <span className="font-bold text-primary">${monthlyRecurring.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm font-medium text-foreground">Plan Distribution</span>
            </div>
            <div className="space-y-2">
              {["per_driver", "flat_fleet", "commission"].map(model => {
                const count = subscriptions.filter(s => s.pricing_model === model).length;
                const labels = { per_driver: "Starter (per driver)", flat_fleet: "Growth (flat fleet)", commission: "Scale (commission)" };
                return (
                  <div key={model} className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{labels[model]}</span>
                    <span className="font-semibold">{count} tenants</span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-2 mb-3">
              <Building2 className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm font-medium text-foreground">Tenant Status</span>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Active</span>
                <span className="font-semibold text-green-500">{activeTenants.length}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Trial</span>
                <span className="font-semibold text-blue-500">{trialTenants.length}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Suspended</span>
                <span className="font-semibold text-destructive">{tenants.filter(t => t.status === "suspended").length}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Cancelled</span>
                <span className="font-semibold text-muted-foreground">{tenants.filter(t => t.status === "cancelled").length}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}