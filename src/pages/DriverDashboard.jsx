import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Car,
  DollarSign,
  TrendingUp,
  MapPin,
  Clock,
  Star,
  AlertCircle,
  CheckCircle,
  XCircle,
} from "lucide-react";
import { motion } from "framer-motion";
import { createPageUrl } from "@/utils";
import OnlineToggle from "../components/tracking/OnlineToggle";
import ActiveRideTracker from "../components/driver/ActiveRideTracker";

export default function DriverDashboard() {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);
      setIsLoading(false);
    } catch (error) {
      console.error("Error loading user:", error);
      setIsLoading(false);
    }
  };

  const { data: driverProfile } = useQuery({
    queryKey: ["driverProfile", user?.email],
    queryFn: async () => {
      const profiles = await base44.entities.DriverProfile.filter({ user_email: user.email });
      return profiles[0] || null;
    },
    enabled: !!user,
  });

  const { data: rides = [] } = useQuery({
    queryKey: ["driverRides", user?.email],
    queryFn: () => base44.entities.Ride.filter({ driver_email: user.email }, "-created_date", 10),
    enabled: !!user,
  });

  const { data: activeRides = [] } = useQuery({
    queryKey: ["activeRides", user?.email],
    queryFn: () => base44.entities.Ride.filter({
      driver_email: user.email,
      status: "in_progress",
    }),
    enabled: !!user,
    refetchInterval: 5000,
  });

  const { data: pendingRides = [] } = useQuery({
    queryKey: ["pendingRides", user?.email],
    queryFn: () => base44.entities.Ride.filter({
      status: "requested",
    }),
    enabled: !!user && driverProfile?.is_online,
    refetchInterval: 3000,
  });

  // Show loading
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[#15B46A] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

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

  const completedRides = rides.filter((r) => r.status === "completed");
  const todayRides = completedRides.filter((r) => {
    const rideDate = new Date(r.created_date);
    const today = new Date();
    return rideDate.toDateString() === today.toDateString();
  });
  const todayEarnings = todayRides.reduce((sum, r) => sum + (r.agreed_price || 0) * 0.85, 0);

  const stats = [
    {
      icon: Car,
      label: "Total Trips",
      value: completedRides.length,
      color: "bg-blue-500",
    },
    {
      icon: DollarSign,
      label: "Today's Earnings",
      value: `$${todayEarnings.toFixed(2)}`,
      color: "bg-green-500",
    },
    {
      icon: Star,
      label: "Rating",
      value: driverProfile?.rating?.toFixed(1) || "5.0",
      color: "bg-yellow-500",
    },
    {
      icon: TrendingUp,
      label: "Today's Trips",
      value: todayRides.length,
      color: "bg-purple-500",
    },
  ];

  // Check verification status
  const needsVerification = driverProfile?.background_check_status !== "approved";

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-[#15B46A] to-[#0F9456] rounded-3xl p-8 text-white shadow-xl"
      >
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">
              Welcome Back, {user?.full_name?.split(" ")[0]}! 🚗
            </h1>
            <p className="text-white/90">Ready to hit the road?</p>
          </div>
          <OnlineToggle driverProfile={driverProfile} userEmail={user.email} />
        </div>
      </motion.div>

      {/* Verification Alert */}
      {needsVerification && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card className="border-orange-500 bg-orange-50">
            <CardContent className="p-6 flex items-start gap-4">
              <AlertCircle className="w-6 h-6 text-orange-600 flex-shrink-0 mt-1" />
              <div className="flex-1">
                <h3 className="font-semibold text-orange-900 mb-1">
                  Verification Required
                </h3>
                <p className="text-sm text-orange-700 mb-3">
                  Complete your verification to start accepting rides
                </p>
                <Button
                  size="sm"
                  className="bg-orange-600 hover:bg-orange-700"
                  onClick={() =>
                    (window.location.href = createPageUrl("CompleteVerification"))
                  }
                >
                  Complete Verification
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Active Ride */}
      {activeRides.length > 0 && (
        <ActiveRideTracker ride={activeRides[0]} driverEmail={user.email} />
      )}

      {/* Stats */}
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
                  <div
                    className={`w-12 h-12 ${stat.color} rounded-xl flex items-center justify-center mb-4`}
                  >
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <p className="text-2xl font-bold text-gray-900 mb-1">
                    {stat.value}
                  </p>
                  <p className="text-sm text-gray-600">{stat.label}</p>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="grid md:grid-cols-3 gap-4">
        <Button
          variant="outline"
          className="h-20 flex-col"
          onClick={() => (window.location.href = createPageUrl("RideHistory"))}
        >
          <Clock className="w-6 h-6 mb-2" />
          My Trips
        </Button>
        <Button
          variant="outline"
          className="h-20 flex-col"
          onClick={() => (window.location.href = createPageUrl("DriverEarnings"))}
        >
          <DollarSign className="w-6 h-6 mb-2" />
          Earnings
        </Button>
        <Button
          variant="outline"
          className="h-20 flex-col"
          onClick={() =>
            (window.location.href = createPageUrl("VehicleManagement"))
          }
        >
          <Car className="w-6 h-6 mb-2" />
          My Vehicles
        </Button>
      </div>

      {/* Pending Rides */}
      {driverProfile?.is_online && pendingRides.length > 0 && (
        <Card>
          <CardContent className="p-6">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-[#15B46A]" />
              Available Rides ({pendingRides.length})
            </h2>
            <div className="space-y-3">
              {pendingRides.slice(0, 3).map((ride) => (
                <div
                  key={ride.id}
                  className="flex items-center gap-4 p-4 rounded-xl border border-gray-200 hover:border-[#15B46A] hover:shadow-md transition-all"
                >
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900">
                      {ride.pickup_location}
                    </p>
                    <p className="text-sm text-gray-500">
                      to {ride.dropoff_location}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-[#15B46A]">
                      ${ride.passenger_offer}
                    </p>
                    <Button size="sm" className="mt-2">
                      Accept
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recent Rides */}
      <Card>
        <CardContent className="p-6">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5 text-[#15B46A]" />
            Recent Trips
          </h2>
          {rides.length === 0 ? (
            <div className="text-center py-12">
              <Car className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No trips yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {rides.slice(0, 5).map((ride) => (
                <div
                  key={ride.id}
                  className="flex items-center gap-4 p-4 rounded-xl border border-gray-200"
                >
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      ride.status === "completed"
                        ? "bg-green-100"
                        : ride.status === "cancelled"
                        ? "bg-red-100"
                        : "bg-blue-100"
                    }`}
                  >
                    {ride.status === "completed" ? (
                      <CheckCircle className="w-5 h-5 text-green-600" />
                    ) : ride.status === "cancelled" ? (
                      <XCircle className="w-5 h-5 text-red-600" />
                    ) : (
                      <Clock className="w-5 h-5 text-blue-600" />
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900">
                      {ride.pickup_location}
                    </p>
                    <p className="text-sm text-gray-500">
                      to {ride.dropoff_location}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-[#15B46A]">
                      ${((ride.agreed_price || 0) * 0.85).toFixed(2)}
                    </p>
                    <p className="text-xs text-gray-500 capitalize">
                      {ride.status.replace("_", " ")}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}