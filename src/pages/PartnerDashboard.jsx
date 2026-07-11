import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { createPageUrl } from "@/utils";
import DashboardHeader from "@/components/shared/DashboardHeader";
import AIChat from "@/components/AIChat";
import StatCard from "@/components/shared/StatCard";
import QuickLinkCard from "@/components/shared/QuickLinkCard";
import { DollarSign, Users, Car, TrendingUp, Briefcase, MapPin, LogOut } from "lucide-react";

export default function PartnerDashboard() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);
    } catch (error) {
      window.location.href = createPageUrl("UniversalLogin");
    }
  };

  const handleLogout = async () => {
    try {
      await base44.auth.logout();
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      window.location.href = createPageUrl("Home");
    }
  };

  const { data: partnerProfile } = useQuery({
    queryKey: ["partnerProfile"],
    queryFn: () => base44.entities.PartnerProfile.filter({ user_email: user?.email }),
    enabled: !!user,
  });

  const stats = [
    { icon: DollarSign, label: "Total Earnings", value: "$24,580", change: "+18%" },
    { icon: Users, label: "Active Drivers", value: "12", change: "+2" },
    { icon: Car, label: "Fleet Size", value: "15" },
    { icon: TrendingUp, label: "This Month", value: "$8,450", change: "+12%" }
  ];

  const quickLinks = [
    { icon: Users, label: "Manage Drivers", desc: "View and manage drivers", href: "PartnerProviders" },
    { icon: Car, label: "Fleet Management", desc: "Manage vehicles", href: "PartnerVehicles" },
    { icon: DollarSign, label: "Earnings", desc: "View detailed earnings", href: "PartnerEarnings" },
    { icon: Briefcase, label: "Profile", desc: "Manage profile", href: "PartnerProfile" },
    { icon: DollarSign, label: "Wallet", desc: "Manage balance", href: "PartnerWallet" },
    { icon: MapPin, label: "Support", desc: "Get assistance", href: "Support" }
  ];

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <DashboardHeader title="Partner Dashboard" user={user} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6 flex justify-end">
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 rounded-lg border border-destructive/50 text-destructive hover:bg-destructive hover:text-destructive-foreground font-semibold text-sm transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>

        <div className="mb-8">
          <h2 className="text-3xl font-extrabold text-foreground mb-2">Partner Dashboard</h2>
          <p className="text-muted-foreground">Manage your fleet and drivers</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => (
            <StatCard key={index} {...stat} />
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {quickLinks.map((link, index) => (
            <QuickLinkCard key={index} {...link} />
          ))}
        </div>
      </div>

      <AIChat role="partner" />
    </>
  );
}