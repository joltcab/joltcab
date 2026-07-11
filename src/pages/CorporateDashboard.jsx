import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { createPageUrl } from "@/utils";
import DashboardHeader from "@/components/shared/DashboardHeader";
import AIChat from "@/components/AIChat";
import StatCard from "@/components/shared/StatCard";
import QuickLinkCard from "@/components/shared/QuickLinkCard";
import { DollarSign, Users, Calendar, TrendingUp, Briefcase, MapPin } from "lucide-react";

export default function CorporateDashboard() {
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

  const { data: corporateProfile } = useQuery({
    queryKey: ["corporateProfile"],
    queryFn: () => base44.entities.CorporateProfile.filter({ user_email: user?.email }),
    enabled: !!user,
  });

  const stats = [
    { icon: DollarSign, label: "Monthly Spent", value: "$12,450", change: "+12%" },
    { icon: Users, label: "Team Members", value: corporateProfile?.[0]?.employee_count || 0 },
    { icon: Calendar, label: "Total Bookings", value: "284", change: "+8%" },
    { icon: TrendingUp, label: "This Month", value: "42" }
  ];

  const quickLinks = [
    { icon: MapPin, label: "Ride History", desc: "View all bookings", href: "RideHistory" },
    { icon: Briefcase, label: "Company Profile", desc: "Manage details", href: "Profile" },
    { icon: Users, label: "Support", desc: "Get assistance", href: "Support" }
  ];

  return (
    <>
      <DashboardHeader title="Corporate Dashboard" user={user} />
      
      <div className="space-y-8 p-6">
        <div>
          <h2 className="text-3xl font-extrabold text-foreground">Corporate Dashboard</h2>
          <p className="text-muted-foreground mt-1">Manage your team's transportation</p>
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

      <AIChat role="corporate" />
    </>
  );
}