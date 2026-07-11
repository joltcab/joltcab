import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQueryClient } from "@tanstack/react-query";
import { createPageUrl } from "@/utils";
import DashboardHeader from "@/components/shared/DashboardHeader";
import ActiveRideTracker from "@/components/driver/ActiveRideTracker";
import OnlineToggle from "@/components/tracking/OnlineToggle";
import AIChat from "@/components/AIChat";
import StatCard from "@/components/shared/StatCard";
import QuickLinkCard from "@/components/shared/QuickLinkCard";
import { Car, DollarSign, TrendingUp, Clock } from "lucide-react";

export default function DriverDashboard() {
  const [user, setUser] = useState(null);
  const [driverProfile, setDriverProfile] = useState(null);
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
      window.location.href = createPageUrl("UniversalLogin");
    }
  };

  const toggleOnline = async (isOnline) => {
    if (!driverProfile) return;
    await base44.entities.DriverProfile.update(driverProfile.id, { is_online: isOnline });
    setDriverProfile({ ...driverProfile, is_online: isOnline });
    queryClient.invalidateQueries(['driverProfile']);
  };

  const stats = [
    { icon: DollarSign, label: "Today's Earnings", value: "$124" },
    { icon: Car, label: "Completed Trips", value: "8" },
    { icon: Clock, label: "Hours Online", value: "6.5" },
    { icon: TrendingUp, label: "Rating", value: "4.8" }
  ];

  const quickLinks = [
    { icon: DollarSign, label: "Earnings", desc: "View detailed earnings", href: "DriverEarnings" },
    { icon: Car, label: "Trip History", desc: "View completed trips", href: "RideHistory" },
    { icon: Car, label: "Vehicle", desc: "Manage vehicle", href: "VehicleManagement" }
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
      <DashboardHeader title="Driver Dashboard" user={user} />

      <div className="space-y-8 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-extrabold text-foreground">Welcome, {user.full_name || user.email}!</h2>
            <p className="text-muted-foreground mt-1">Ready to earn today?</p>
          </div>
          {driverProfile && (
            <OnlineToggle isOnline={driverProfile.is_online || false} onToggle={toggleOnline} />
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, index) => (
            <StatCard key={index} {...stat} />
          ))}
        </div>

        <ActiveRideTracker userEmail={user.email} />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {quickLinks.map((link, index) => (
            <QuickLinkCard key={index} {...link} />
          ))}
        </div>
      </div>

      <AIChat role="driver" />
    </>
  );
}