import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { useToast } from "@/components/ui/use-toast";
import { Shield, Loader2, BarChart3, Building2, Receipt } from "lucide-react";
import PlatformOverview from "@/components/landlord/PlatformOverview";
import TenantTable from "@/components/landlord/TenantTable";

const NAV_ITEMS = [
  { key: "overview", label: "Overview", icon: BarChart3 },
  { key: "tenants", label: "Tenants", icon: Building2 },
];

export default function LandlordConsole() {
  const [activeTab, setActiveTab] = useState("overview");
  const [generating, setGenerating] = useState(false);
  const { toast } = useToast();

  const handleGenerateInvoices = async () => {
    setGenerating(true);
    try {
      const { data } = await base44.functions.invoke("generateTenantInvoices", {});
      toast({
        title: "Invoices generated",
        description: `${data.generated || 0} invoice(s) created and emailed to tenants.`,
      });
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Billing failed",
        description: err?.response?.data?.error || err?.message || "Could not generate invoices.",
      });
    } finally {
      setGenerating(false);
    }
  };

  const { data: tenants = [], isLoading: tenantsLoading } = useQuery({
    queryKey: ["landlordTenants"],
    queryFn: () => base44.entities.Tenant.list("-created_date", 200),
  });

  const { data: subscriptions = [], isLoading: subsLoading } = useQuery({
    queryKey: ["landlordSubscriptions"],
    queryFn: () => base44.entities.TenantSubscription.list("-created_date", 200),
  });

  const isLoading = tenantsLoading || subsLoading;

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <aside className="w-60 border-r border-border bg-card flex flex-col shrink-0 hidden md:flex">
        <div className="p-5 border-b border-border">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 bg-primary rounded-lg flex items-center justify-center">
              <Shield className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h2 className="font-bold text-foreground text-sm">Landlord Console</h2>
              <p className="text-xs text-muted-foreground">Platform Control</p>
            </div>
          </div>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {NAV_ITEMS.map(item => {
            const Icon = item.icon;
            const isActive = activeTab === item.key;
            return (
              <button
                key={item.key}
                onClick={() => setActiveTab(item.key)}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-primary/15 text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="border-b border-border bg-card px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold text-foreground capitalize">{activeTab}</h1>
              <p className="text-sm text-muted-foreground">
                {activeTab === "overview" ? "Platform-wide performance and revenue" : "Manage all tenant companies"}
              </p>
            </div>
            <button
              onClick={handleGenerateInvoices}
              disabled={generating}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 disabled:opacity-50 transition-colors"
            >
              {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Receipt className="w-4 h-4" />}
              {generating ? "Generating…" : "Generate Invoices"}
            </button>
          </div>
        </header>

        <main className="flex-1 p-6 overflow-y-auto">
          {/* Mobile tab switcher */}
          <div className="flex gap-2 mb-4 md:hidden">
            {NAV_ITEMS.map(item => (
              <button
                key={item.key}
                onClick={() => setActiveTab(item.key)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium ${
                  activeTab === item.key ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-3">
              <Loader2 className="w-8 h-8 text-primary animate-spin" />
              <p className="text-sm text-muted-foreground">Loading platform data…</p>
            </div>
          ) : activeTab === "overview" ? (
            <PlatformOverview tenants={tenants} subscriptions={subscriptions} />
          ) : (
            <TenantTable tenants={tenants} subscriptions={subscriptions} />
          )}
        </main>
      </div>
    </div>
  );
}