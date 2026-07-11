import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { createPageUrl } from "@/utils";
import DashboardHeader from "../components/shared/DashboardHeader";
import AIChat from "../components/AIChat";
import { Card, CardContent } from "@/components/ui/card";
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
      console.error("Error loading user");
      window.location.href = createPageUrl("UniversalLogin");
    }
  };

  const { data: corporateProfile } = useQuery({
    queryKey: ["corporateProfile"],
    queryFn: () => base44.entities.CorporateProfile.filter({ user_email: user?.email }),
    enabled: !!user,
  });

  const stats = [
    { icon: DollarSign, label: "Monthly Spent", value: "$12,450", change: "+12%", color: "bg-green-500" },
    { icon: Users, label: "Team Members", value: corporateProfile?.[0]?.employee_count || 0, change: "", color: "bg-blue-500" },
    { icon: Calendar, label: "Total Bookings", value: "284", change: "+8%", color: "bg-purple-500" },
    { icon: TrendingUp, label: "This Month", value: "42", change: "", color: "bg-orange-500" }
  ];

  const quickLinks = [
    { icon: MapPin, label: "Ride History", desc: "View all bookings", href: "RideHistory", bg: "bg-blue-100 dark:bg-blue-500/15", text: "text-blue-600 dark:text-blue-400" },
    { icon: Briefcase, label: "Company Profile", desc: "Manage details", href: "Profile", bg: "bg-purple-100 dark:bg-purple-500/15", text: "text-purple-600 dark:text-purple-400" },
    { icon: Users, label: "Support", desc: "Get assistance", href: "Support", bg: "bg-green-100 dark:bg-green-500/15", text: "text-green-600 dark:text-green-400" }
  ];

  return (
    <>
      <DashboardHeader title="Corporate Dashboard" user={user} />
      
      <div className="space-y-8 p-6">
        <div>
          <h2 className="text-3xl font-bold text-foreground">Corporate Dashboard</h2>
          <p className="text-muted-foreground mt-1">Manage your team's transportation</p>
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

      <AIChat role="corporate" />
    </>
  );
}