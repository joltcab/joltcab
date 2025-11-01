
import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Car, DollarSign, Star, TrendingUp, Clock, CheckCircle, LogOut } from "lucide-react";
import { motion } from "framer-motion";
import DashboardHeader from "../components/shared/DashboardHeader";
import OnlineToggle from "../components/tracking/OnlineToggle";
import ActiveRideTracker from "../components/driver/ActiveRideTracker";
import AIChat from "../components/AIChat";
import { createPageUrl } from "@/utils/navigation"; // Assuming this utility exists

export default function DriverDashboard() {
  const [user, setUser] = useState(null);
  const [driverProfile, setDriverProfile] = useState(null); // New state for driver profile
  const [sidebarOpen, setSidebarOpen] = useState(false); // New state for sidebar
  const [isLoadingUser, setIsLoadingUser] = useState(true); // Renamed and kept for initial user loading UI
  const queryClient = useQueryClient(); // New hook

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    setIsLoadingUser(true); // Start loading user data
    try {
      const userData = await base44.auth.me();
      setUser(userData);
      
      // Fetch driver profile immediately after user data
      if (userData?.email) {
        const profiles = await base44.entities.DriverProfile.filter({ user_email: userData.email });
        if (profiles && profiles.length > 0) {
          setDriverProfile(profiles[0]);
        }
      }
    } catch (error) {
      console.error("Error loading user:", error);
      // Redirect to login page if user data cannot be loaded
      window.location.href = createPageUrl("UniversalLogin");
    } finally {
      setIsLoadingUser(false); // Stop loading user data
    }
  };

  const handleLogout = async () => {
    try {
      await base44.auth.logout();
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      window.location.href = createPageUrl("Home"); // Redirect to home after logout
    }
  };

  // Fetch driver's rides using react-query
  const { data: rides = [] } = useQuery({
    queryKey: ["driverRides", user?.email],
    queryFn: () => base44.entities.Ride.filter({ driver_email: user?.email }, "-created_date", 10),
    enabled: !!user, // Only fetch rides if user data is available
  });

  // Display a loading spinner while user data is being fetched
  if (isLoadingUser) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[#15B46A] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  // Display an error message if user data failed to load and no redirect occurred
  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-red-600 mb-4">Failed to load user data</p>
          <Button onClick={() => window.location.reload()}>Retry</Button>
        </div>
      </div>
    );
  }

  const completedRides = rides.filter(r => r.status === 'completed');
  const todayRides = completedRides.filter(r => {
    const rideDate = new Date(r.created_date);
    const today = new Date();
    return rideDate.toDateString() === today.toDateString();
  });
  const todayEarnings = todayRides.reduce((sum, r) => sum + (r.agreed_price || 0), 0);

  const stats = [
    { icon: DollarSign, label: "Today's Earnings", value: `$${todayEarnings.toFixed(2)}`, color: "bg-green-500" },
    { icon: Car, label: "Total Trips", value: completedRides.length, color: "bg-blue-500" },
    { icon: Star, label: "Rating", value: driverProfile?.rating?.toFixed(1) || "5.0", color: "bg-yellow-500" }, // Use state driverProfile
    { icon: CheckCircle, label: "Today's Trips", value: todayRides.length, color: "bg-purple-500" }
  ];

  return (
    <>
      <DashboardHeader 
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        title="Driver Dashboard"
        user={user}
      />
      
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

        {/* Welcome Header with Online Toggle */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-[#15B46A] to-[#0F9456] rounded-3xl p-8 text-white shadow-xl"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold mb-2">
                Welcome, {user?.full_name?.split(' ')[0]}! 🚗
              </h1>
              <p className="text-white/90">Ready to start earning today?</p>
            </div>
            <OnlineToggle driverEmail={user.email} />
          </div>
        </motion.div>

        {/* Active Ride Tracker */}
        <ActiveRideTracker driverEmail={user.email} />

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className={`w-12 h-12 ${stat.color} rounded-xl flex items-center justify-center mb-4 shadow-md`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <p className="text-3xl font-bold text-gray-900 mb-1">{stat.value}</p>
                    <p className="text-sm text-gray-600">{stat.label}</p>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>

        {/* Recent Trips */}
        <Card>
          <CardContent className="p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Recent Trips</h2>
            {completedRides.length === 0 ? (
              <div className="text-center py-12">
                <Car className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600">No completed trips yet</p>
                <p className="text-sm text-gray-500 mt-2">Go online to start receiving ride requests!</p>
              </div>
            ) : (
              <div className="space-y-4">
                {completedRides.slice(0, 5).map((ride) => (
                  <div key={ride.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-[#15B46A]/10 rounded-full flex items-center justify-center">
                        <Car className="w-6 h-6 text-[#15B46A]" />
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">
                          {ride.pickup_location} → {ride.dropoff_location}
                        </p>
                        <p className="text-sm text-gray-600 flex items-center gap-2 mt-1">
                          <Clock className="w-4 h-4" />
                          {new Date(ride.created_date).toLocaleDateString()} • {ride.duration_minutes || "N/A"} min
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-green-600">${ride.agreed_price || "N/A"}</p>
                      <p className="text-sm text-gray-600">{ride.distance_km?.toFixed(1) || "N/A"} km</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <AIChat role="driver" /> {/* Changed prop name from userRole to role */}
    </>
  );
}
