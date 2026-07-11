import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQueryClient } from "@tanstack/react-query";
import { createPageUrl } from "@/utils";
import DashboardHeader from "../components/shared/DashboardHeader";
import ActiveRideTracker from "../components/driver/ActiveRideTracker";
import OnlineToggle from "../components/tracking/OnlineToggle";
import AIChat from "../components/AIChat";
import { Card, CardContent } from "@/components/ui/card";
import { Car, DollarSign, TrendingUp, Clock } from "lucide-react";

export default function DriverDashboard() {
  const [user, setUser] = useState(null);
  const [driverProfile, setDriverProfile] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const queryClient = useQueryClient();

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);
      
      const profiles = await base44.entities.DriverProfile.filter({ user_email: userData.email });
      if (profiles && profiles.length > 0) {
        setDriverProfile(profiles[0]);
      }
    } catch (error) {
      console.error("Error loading user:", error);
      window.location.href = createPageUrl("UniversalLogin");
    }
  };

  const toggleOnline = async (isOnline) => {
    if (!driverProfile) return;
    
    await base44.entities.DriverProfile.update(driverProfile.id, {
      is_online: isOnline
    });
    
    setDriverProfile({ ...driverProfile, is_online: isOnline });
    queryClient.invalidateQueries(['driverProfile']);
  };

  const stats = [
    { icon: DollarSign, label: "Today's Earnings", value: "$124", color: "bg-green-500" },
    { icon: Car, label: "Completed Trips", value: "8", color: "bg-blue-500" },
    { icon: Clock, label: "Hours Online", value: "6.5", color: "bg-purple-500" },
    { icon: TrendingUp, label: "Rating", value: "4.8", color: "bg-orange-500" }
  ];

  const quickLinks = [
    { icon: DollarSign, label: "Earnings", desc: "View detailed earnings", href: "DriverEarnings", bg: "bg-green-100 dark:bg-green-500/15", text: "text-green-600 dark:text-green-400" },
    { icon: Car, label: "Trip History", desc: "View completed trips", href: "RideHistory", bg: "bg-blue-100 dark:bg-blue-500/15", text: "text-blue-600 dark:text-blue-400" },
    { icon: Car, label: "Vehicle", desc: "Manage vehicle", href: "VehicleManagement", bg: "bg-purple-100 dark:bg-purple-500/15", text: "text-purple-600 dark:text-purple-400" }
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
        title="Driver Dashboard"
        user={user}
      />

      <div className="space-y-8 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold text-foreground">Welcome, {user.full_name || user.email}!</h2>
            <p className="text-muted-foreground mt-1">Ready to earn today?</p>
          </div>
          {driverProfile && (
            <OnlineToggle 
              isOnline={driverProfile.is_online || false}
              onToggle={toggleOnline}
            />
          )}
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

        <ActiveRideTracker userEmail={user.email} />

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

      <AIChat role="driver" />
    </>
  );
}