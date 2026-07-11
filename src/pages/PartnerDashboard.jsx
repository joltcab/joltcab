import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { createPageUrl } from "@/utils";
import DashboardHeader from "../components/shared/DashboardHeader";
import AIChat from "../components/AIChat";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DollarSign, Users, Car, TrendingUp, Briefcase, MapPin, LogOut } from "lucide-react";

export default function PartnerDashboard() {
  const [user, setUser] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);
    } catch (error) {
      console.error("Error loading user:", error);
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
    { icon: DollarSign, label: "Total Earnings", value: "$24,580", change: "+18%", color: "bg-green-500" },
    { icon: Users, label: "Active Drivers", value: "12", change: "+2", color: "bg-blue-500" },
    { icon: Car, label: "Fleet Size", value: "15", change: "", color: "bg-purple-500" },
    { icon: TrendingUp, label: "This Month", value: "$8,450", change: "+12%", color: "bg-orange-500" }
  ];

  const quickLinks = [
    { icon: Users, label: "Manage Drivers", desc: "View and manage drivers", href: "PartnerProviders", bg: "bg-blue-100 dark:bg-blue-500/15", text: "text-blue-600 dark:text-blue-400" },
    { icon: Car, label: "Fleet Management", desc: "Manage vehicles", href: "PartnerVehicles", bg: "bg-purple-100 dark:bg-purple-500/15", text: "text-purple-600 dark:text-purple-400" },
    { icon: DollarSign, label: "Earnings", desc: "View detailed earnings", href: "PartnerEarnings", bg: "bg-green-100 dark:bg-green-500/15", text: "text-green-600 dark:text-green-400" },
    { icon: Briefcase, label: "Profile", desc: "Manage profile", href: "PartnerProfile", bg: "bg-indigo-100 dark:bg-indigo-500/15", text: "text-indigo-600 dark:text-indigo-400" },
    { icon: DollarSign, label: "Wallet", desc: "Manage balance", href: "PartnerWallet", bg: "bg-orange-100 dark:bg-orange-500/15", text: "text-orange-600 dark:text-orange-400" },
    { icon: MapPin, label: "Support", desc: "Get assistance", href: "Support", bg: "bg-red-100 dark:bg-red-500/15", text: "text-red-600 dark:text-red-400" }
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
      <DashboardHeader 
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        title="Partner Dashboard"
        user={user}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6 flex justify-end">
          <Button
            onClick={handleLogout}
            variant="outline"
            className="border-2 border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground font-semibold"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Sign Out
          </Button>
        </div>

        <div className="mb-8">
          <h2 className="text-3xl font-bold text-foreground mb-2">Partner Dashboard</h2>
          <p className="text-muted-foreground">Manage your fleet and drivers</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <Card key={index} className="bg-card">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className={`${stat.color} p-3 rounded-xl`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    {stat.change && (
                      <span className="text-sm font-semibold text-green-600 dark:text-green-400">
                        {stat.change}
                      </span>
                    )}
                  </div>
                  <p className="text-2xl font-bold text-foreground mb-1">{stat.value}</p>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {quickLinks.map((link, index) => {
            const Icon = link.icon;
            return (
              <Card key={index} className="hover:shadow-lg transition-all cursor-pointer bg-card" onClick={() => window.location.href = createPageUrl(link.href)}>
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className={`${link.bg} p-4 rounded-xl`}>
                      <Icon className={`w-6 h-6 ${link.text}`} />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground">{link.label}</h3>
                      <p className="text-sm text-muted-foreground">{link.desc}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      <AIChat role="partner" />
    </>
  );
}