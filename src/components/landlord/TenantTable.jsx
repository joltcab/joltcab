import React, { useState, useMemo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Search, Building2, ChevronRight } from "lucide-react";
import moment from "moment";

const STATUS_STYLES = {
  active: "bg-green-500/15 text-green-600 dark:text-green-400",
  trial: "bg-blue-500/15 text-blue-600 dark:text-blue-400",
  suspended: "bg-destructive/15 text-destructive",
  cancelled: "bg-muted text-muted-foreground",
};

const PLAN_LABELS = {
  per_driver: "Starter",
  flat_fleet: "Growth",
  commission: "Scale",
};

export default function TenantTable({ tenants, subscriptions, onSelectTenant }) {
  const [search, setSearch] = useState("");

  const subByTenant = useMemo(() => {
    const map = {};
    subscriptions.forEach(s => { map[s.tenant_id] = s; });
    return map;
  }, [subscriptions]);

  const filtered = useMemo(() => {
    if (!search) return tenants;
    const q = search.toLowerCase();
    return tenants.filter(t =>
      t.name?.toLowerCase().includes(q) ||
      t.contact_email?.toLowerCase().includes(q) ||
      t.subdomain?.toLowerCase().includes(q)
    );
  }, [tenants, search]);

  return (
    <Card>
      <CardContent className="p-0">
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h3 className="font-semibold text-foreground flex items-center gap-2">
            <Building2 className="w-4 h-4 text-primary" />
            Tenants
          </h3>
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search tenants..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-muted-foreground">
                <th className="p-4 font-medium">Company</th>
                <th className="p-4 font-medium">Plan</th>
                <th className="p-4 font-medium">Status</th>
                <th className="p-4 font-medium text-right">Drivers</th>
                <th className="p-4 font-medium text-right">Rides (period)</th>
                <th className="p-4 font-medium text-right">Est. Monthly</th>
                <th className="p-4 font-medium">Next Billing</th>
                <th className="p-4"></th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-muted-foreground">
                    No tenants found
                  </td>
                </tr>
              ) : (
                filtered.map(tenant => {
                  const sub = subByTenant[tenant.id];
                  const baseFee = 90;
                  let usage = 0;
                  if (sub) {
                    if (sub.pricing_model === "per_driver") usage = (sub.period_active_drivers || 0) * 25;
                    else if (sub.pricing_model === "flat_fleet") usage = 899;
                    else if (sub.pricing_model === "commission") usage = sub.period_commission_earned || 0;
                  }
                  const monthly = sub ? baseFee + usage : 0;

                  return (
                    <tr
                      key={tenant.id}
                      onClick={() => onSelectTenant?.(tenant)}
                      className="border-b border-border last:border-0 hover:bg-muted/40 cursor-pointer transition-colors"
                    >
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-lg bg-primary/15 flex items-center justify-center shrink-0">
                            <Building2 className="w-4 h-4 text-primary" />
                          </div>
                          <div className="min-w-0">
                            <p className="font-medium text-foreground truncate">{tenant.name}</p>
                            <p className="text-xs text-muted-foreground truncate">{tenant.subdomain || tenant.contact_email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        {sub ? (
                          <Badge variant="secondary">{PLAN_LABELS[sub.pricing_model] || sub.pricing_model}</Badge>
                        ) : (
                          <span className="text-xs text-muted-foreground">No plan</span>
                        )}
                      </td>
                      <td className="p-4">
                        <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_STYLES[tenant.status] || STATUS_STYLES.cancelled}`}>
                          {tenant.status}
                        </span>
                      </td>
                      <td className="p-4 text-right font-medium">{sub?.period_active_drivers || 0}</td>
                      <td className="p-4 text-right">{sub?.period_rides || 0}</td>
                      <td className="p-4 text-right font-semibold text-primary">
                        ${monthly.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                      </td>
                      <td className="p-4 text-muted-foreground">
                        {sub?.next_billing_date ? moment(sub.next_billing_date).format("MMM D, YYYY") : "—"}
                      </td>
                      <td className="p-4">
                        <ChevronRight className="w-4 h-4 text-muted-foreground" />
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}