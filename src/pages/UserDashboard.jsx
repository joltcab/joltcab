import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { createPageUrl } from "@/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import DashboardHeader from "../components/shared/DashboardHeader";
import AIChat from "../components/AIChat";
import RideBookingDialog from "../components/booking/RideBookingDialog";
import {
  MapPin, Clock, DollarSign, TrendingUp, 
  Calendar, User, CreditCard, Bell
} from "lucide-react";

export default function UserDashboard() {
  const [user, setUser] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showBookingDialog, setShowBookingDialog] = useState(false);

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

  const stats = [
    { icon: MapPin, label: "Total Rides", value: "48", change: "+12%", color: "bg-blue-500" },
    { icon: Clock, label: "Hours Saved", value: "124", change: "+8%", color: "bg-green-500" },
    { icon: DollarSign, label: "Total Spent", value: "$1,240", change: "+15%", color: "bg-purple-500" },
    { icon: TrendingUp, label: "This Month", value: "12", change: "+3", color: "bg-orange-500" }
  ];

  const quickLinks = [
    { icon: Calendar, label: "Ride History", desc: "View past trips", href: "RideHistory", bg: "bg-blue-100 dark:bg-blue-500/15", text: "text-blue-600 dark:text-blue-400" },
    { icon: User, label: "Profile", desc: "Manage account", href: "Profile", bg: "bg-purple-100 dark:bg-purple-500/15", text: "text-purple-600 dark:text-purple-400" },
    { icon: CreditCard, label: "Payments", desc: "Payment methods", href: "PaymentMethods", bg: "bg-green-100 dark:bg-green-500/15", text: "text-green-600 dark:text-green-400" },
    { icon: DollarSign, label: "Wallet", desc: "Manage balance", href: "Wallet", bg: "bg-orange-100 dark:bg-orange-500/15", text: "text-orange-600 dark:text-orange-400" },
    { icon: Bell, label: "Support", desc: "Get help", href: "Support", bg: "bg-red-100 dark:bg-red-500/15", text: "text-red-600 dark:text-red-400" },
    { icon: Bell, label: "Notifications", desc: "Preferences", href: "NotificationSettings", bg: "bg-indigo-100 dark:bg-indigo-500/15", text: "text-indigo-600 dark:text-indigo-400" }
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
    <div className="min-h-screen bg-background">
      <DashboardHeader 
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        title="Passenger Dashboard"
        user={user}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-foreground mb-2">
            Welcome back, {user.full_name || user.email}! 👋
          </h2>
          <p className="text-muted-foreground">Ready for your next ride?</p>
        </div>

        {/* Quick Action - Book Ride */}
        <Card className="mb-8 bg-gradient-to-r from-brand to-brand-dark text-foreground shadow-xl border-0">
          <CardContent className="p-8">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <div>
                <h3 className="text-2xl font-bold mb-2">Need a ride?</h3>
                <p className="text-foreground/80">Book your next trip in seconds</p>
              </div>
              <Button 
                size="lg" 
                className="bg-background text-brand-dark hover:bg-muted font-semibold shadow-lg"
                onClick={() => setShowBookingDialog(true)}
              >
                <MapPin className="w-5 h-5 mr-2" />
                Book Now
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <Card key={index} className="hover:shadow-lg transition-shadow bg-card">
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

        {/* Quick Links Grid */}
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

      <AIChat role="user" />
      
      {showBookingDialog && (
        <RideBookingDialog 
          open={showBookingDialog}
          onClose={() => setShowBookingDialog(false)}
          userEmail={user.email}
        />
      )}
    </div>
  );
}