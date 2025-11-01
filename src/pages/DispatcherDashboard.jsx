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

  return (
    <>
      <DashboardHeader title="Dispatcher Dashboard" user={user} />
      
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
          <h2 className="text-3xl font-bold text-gray-900">Dispatcher Dashboard</h2>
          <p className="text-gray-600 mt-1">Coordinate and manage rides</p>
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
                  </div>
                  <p className="text-2xl font-bold text-gray-900 mb-1">{stat.value}</p>
                  <p className="text-sm text-gray-600">{stat.label}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card className="hover:shadow-lg transition-all cursor-pointer" onClick={() => window.location.href = createPageUrl("TripManagement")}>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="bg-blue-100 p-4 rounded-xl">
                  <MapPin className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Trip Management</h3>
                  <p className="text-sm text-gray-600">Manage all trips</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-all cursor-pointer" onClick={() => window.location.href = createPageUrl("ProviderManagement")}>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="bg-green-100 p-4 rounded-xl">
                  <Users className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Drivers</h3>
                  <p className="text-sm text-gray-600">Manage drivers</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-all cursor-pointer" onClick={() => window.location.href = createPageUrl("Support")}>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="bg-purple-100 p-4 rounded-xl">
                  <Radio className="w-6 h-6 text-purple-600" />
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

      <AIChat role="dispatcher" />
    </>
  );
}