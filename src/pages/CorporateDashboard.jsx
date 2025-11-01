import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { createPageUrl } from "@/utils";
import DashboardHeader from "../components/shared/DashboardHeader";
import AIChat from "../components/AIChat";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DollarSign, Users, Calendar, TrendingUp, Briefcase, MapPin, LogOut } from "lucide-react";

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

  const handleLogout = async () => {
    try {
      await base44.auth.logout();
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      window.location.href = createPageUrl("Home");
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

  return (
    <>
      <DashboardHeader title="Corporate Dashboard" user={user} />
      
      <div className="space-y-8 p-6">
        {/* Logout Button - Extra Visible */}
        <div className="flex justify-end">
          <Button
            onClick={handleLogout}
            variant="outline"
            className="border-2 border-red-500 text-red-600 hover:bg-red-500 hover:text-white font-semibold"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Sign Out
          </Button>
        </div>

        <div>
          <h2 className="text-3xl font-bold text-gray-900">Corporate Dashboard</h2>
          <p className="text-gray-600 mt-1">Manage your team's transportation</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <Card key={index}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className={`${stat.color} p-3 rounded-xl`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    {stat.change && (
                      <span className="text-sm font-semibold text-green-600">
                        {stat.change}
                      </span>
                    )}
                  </div>
                  <p className="text-2xl font-bold text-gray-900 mb-1">{stat.value}</p>
                  <p className="text-sm text-gray-600">{stat.label}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card className="hover:shadow-lg transition-all cursor-pointer" onClick={() => window.location.href = createPageUrl("RideHistory")}>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="bg-blue-100 p-4 rounded-xl">
                  <MapPin className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Ride History</h3>
                  <p className="text-sm text-gray-600">View all bookings</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-all cursor-pointer" onClick={() => window.location.href = createPageUrl("Profile")}>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="bg-purple-100 p-4 rounded-xl">
                  <Briefcase className="w-6 h-6 text-purple-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Company Profile</h3>
                  <p className="text-sm text-gray-600">Manage details</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-all cursor-pointer" onClick={() => window.location.href = createPageUrl("Support")}>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="bg-green-100 p-4 rounded-xl">
                  <Users className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Support</h3>
                  <p className="text-sm text-gray-600">Get assistance</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <AIChat role="corporate" />
    </>
  );
}