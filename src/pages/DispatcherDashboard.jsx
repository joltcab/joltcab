import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { createPageUrl } from "@/utils";
import DashboardHeader from "@/components/shared/DashboardHeader";
import AIChat from "@/components/AIChat";
import StatCard from "@/components/shared/StatCard";
import QuickLinkCard from "@/components/shared/QuickLinkCard";
import { MapPin, Car, DollarSign, TrendingUp, Radio, Users, LogOut } from "lucide-react";

export default function DispatcherDashboard() {
  const [user, setUser] = useState(null);
  const [dispatcherProfile, setDispatcherProfile] = useState(null);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);
      const profiles = await base44.entities.DispatcherProfile.filter({ user_email: userData.email });
      if (profiles && profiles.length > 0) {
        setDispatcherProfile(profiles[0]);
      }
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

  const stats = [
    { icon: MapPin, label: "Active Rides", value: "12" },
    { icon: Car, label: "Available Drivers", value: "28" },
    { icon: DollarSign, label: "Today's Revenue", value: "$2,450" },
    { icon: TrendingUp, label: "Completed", value: "145" }
  ];

  const quickLinks = [
    { icon: MapPin, label: "Trip Management", desc: "Manage all trips", href: "TripManagement" },
    { icon: Users, label: "Drivers", desc: "Manage drivers", href: "ProviderManagement" },
    { icon: Radio, label: "Support", desc: "Get assistance", href: "Support" }
  ];

  return (
    <>
      <DashboardHeader title="Dispatcher Dashboard" user={user} />
      
      <div className="space-y-8 p-6">
        <div className="flex justify-end">
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 rounded-lg border border-destructive/50 text-destructive hover:bg-destructive hover:text-destructive-foreground font-semibold text-sm transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>

        <div>
          <h2 className="text-3xl font-extrabold text-foreground">Dispatcher Dashboard</h2>
          <p className="text-muted-foreground mt-1">Coordinate and manage rides</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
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

      <AIChat role="dispatcher" />
    </>
  );
}