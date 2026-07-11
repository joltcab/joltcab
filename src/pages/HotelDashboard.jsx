import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { createPageUrl } from "@/utils";
import DashboardHeader from "@/components/shared/DashboardHeader";
import AIChat from "@/components/AIChat";
import StatCard from "@/components/shared/StatCard";
import QuickLinkCard from "@/components/shared/QuickLinkCard";
import { DollarSign, Users, Hotel, TrendingUp, MapPin, Briefcase, LogOut } from "lucide-react";

export default function HotelDashboard() {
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

  const { data: hotelProfile } = useQuery({
    queryKey: ["hotelProfile"],
    queryFn: () => base44.entities.HotelProfile.filter({ user_email: user?.email }),
    enabled: !!user,
  });

  const stats = [
    { icon: DollarSign, label: "Monthly Commission", value: "$8,240", change: "+15%" },
    { icon: Users, label: "Guest Bookings", value: "186", change: "+22%" },
    { icon: Hotel, label: "This Month", value: "42" },
    { icon: TrendingUp, label: "Rating", value: "4.8" }
  ];

  const quickLinks = [
    { icon: MapPin, label: "Booking History", desc: "View guest rides", href: "RideHistory" },
    { icon: Briefcase, label: "Hotel Profile", desc: "Manage details", href: "Profile" },
    { icon: Hotel, label: "Support", desc: "Get assistance", href: "Support" }
  ];

  return (
    <>
      <DashboardHeader title="Hotel Dashboard" user={user} />
      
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
          <h2 className="text-3xl font-extrabold text-foreground">Hotel Dashboard</h2>
          <p className="text-muted-foreground mt-1">Manage guest transportation services</p>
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

      <AIChat role="hotel" />
    </>
  );
}