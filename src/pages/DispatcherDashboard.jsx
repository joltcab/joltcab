import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { createPageUrl } from "@/utils";
import DashboardHeader from "../components/shared/DashboardHeader";
import AIChat from "../components/AIChat";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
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

  const stats = [
    { icon: MapPin, label: "Active Rides", value: "12", color: "bg-blue-500" },
    { icon: Car, label: "Available Drivers", value: "28", color: "bg-green-500" },
    { icon: DollarSign, label: "Today's Revenue", value: "$2,450", color: "bg-purple-500" },
    { icon: TrendingUp, label: "Completed", value: "145", color: "bg-orange-500" }
  ];

  const quickLinks = [
    { icon: MapPin, label: "Trip Management", desc: "Manage all trips", href: "TripManagement", bg: "bg-blue-100 dark:bg-blue-500/15", text: "text-blue-600 dark:text-blue-400" },
    { icon: Users, label: "Drivers", desc: "Manage drivers", href: "ProviderManagement", bg: "bg-green-100 dark:bg-green-500/15", text: "text-green-600 dark:text-green-400" },
    { icon: Radio, label: "Support", desc: "Get assistance", href: "Support", bg: "bg-purple-100 dark:bg-purple-500/15", text: "text-purple-600 dark:text-purple-400" }
  ];

  return (
    <>
      <DashboardHeader title="Dispatcher Dashboard" user={user} />
      
      <div className="space-y-8 p-6">
        <div className="flex justify-end">
          <Button
            onClick={handleLogout}
            variant="outline"
            className="border-2 border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground font-semibold"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Sign Out
          </Button>
        </div>

        <div>
          <h2 className="text-3xl font-bold text-foreground">Dispatcher Dashboard</h2>
          <p className="text-muted-foreground mt-1">Coordinate and manage rides</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <Card key={index} className="bg-card">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className={`${stat.color} p-3 rounded-xl`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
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

      <AIChat role="dispatcher" />
    </>
  );
}