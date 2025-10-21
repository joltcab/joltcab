
import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import {
  Car,
  DollarSign,
  Star,
  TrendingUp,
  Clock,
  CheckCircle,
  AlertCircle,
  FileText,
  Navigation,
} from "lucide-react";
import { motion } from "framer-motion";
import AIChat from "../components/AIChat";

export default function DriverDashboard() {
  const [user, setUser] = useState(null);
  const [isOnline, setIsOnline] = useState(false);
  const queryClient = useQueryClient();

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);
    } catch (error) {
      console.error("Error loading user");
    }
  };

  const { data: driverProfile } = useQuery({
    queryKey: ["driverProfile"],
    queryFn: () => base44.entities.DriverProfile.filter({ user_email: user?.email }),
    enabled: !!user,
  });

  const { data: rides = [] } = useQuery({
    queryKey: ["driverRides"],
    queryFn: () => base44.entities.Ride.filter({ driver_email: user?.email }, "-created_date", 10),
    enabled: !!user,
  });

  const toggleOnlineMutation = useMutation({
    mutationFn: async (online) => {
      if (driverProfile?.[0]) {
        await base44.entities.DriverProfile.update(driverProfile[0].id, { is_online: online });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["driverProfile"]);
    },
  });

  const handleToggleOnline = (checked) => {
    setIsOnline(checked);
    toggleOnlineMutation.mutate(checked);
  };

  const profile = driverProfile?.[0];
  const completedRides = rides.filter(r => r.status === 'completed');
  const totalEarnings = completedRides.reduce((sum, ride) => sum + (ride.agreed_price || 0), 0);
  const todayRides = rides.filter(r => 
    new Date(r.created_date).toDateString() === new Date().toDateString()
  );
  const todayEarnings = todayRides.reduce((sum, ride) => sum + (ride.agreed_price || 0), 0);

  const stats = [
    {
      icon: DollarSign,
      label: "Today's Earnings",
      value: `$${todayEarnings.toFixed(2)}`,
      color: "bg-green-500",
    },
    {
      icon: Car,
      label: "Total Trips",
      value: profile?.total_trips || 0,
      color: "bg-blue-500",
    },
    {
      icon: Star,
      label: "Rating",
      value: profile?.rating || 5.0,
      color: "bg-yellow-500",
    },
    {
      icon: TrendingUp,
      label: "Total Earned",
      value: `$${totalEarnings.toFixed(2)}`,
      color: "bg-purple-500",
    },
  ];

  const backgroundCheckStatus = {
    pending: { icon: Clock, color: "text-yellow-600", bg: "bg-yellow-100", label: "Pending Review" },
    approved: { icon: CheckCircle, color: "text-green-600", bg: "bg-green-100", label: "Approved" },
    rejected: { icon: AlertCircle, color: "text-red-600", bg: "bg-red-100", label: "Rejected" },
  };

  const currentStatus = backgroundCheckStatus[profile?.background_check_status || 'pending'];
  const StatusIcon = currentStatus.icon;

  return (
    <>
      <div className="space-y-8">
        {/* Driver Status Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-[#15B46A] to-[#0F9456] rounded-3xl p-8 text-white shadow-xl"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold mb-2">Driver Dashboard 🚗</h1>
              <p className="text-white/90">
                {isOnline ? "You're online and ready for rides!" : "Go online to start accepting rides"}
              </p>
            </div>
            <div className="flex items-center gap-4 bg-white/20 backdrop-blur-sm rounded-2xl p-4">
              <span className="font-semibold">Status:</span>
              <Switch
                checked={isOnline}
                onCheckedChange={handleToggleOnline}
                className="data-[state=checked]:bg-white"
              />
              <span className="font-bold">{isOnline ? "Online" : "Offline"}</span>
            </div>
          </div>
        </motion.div>

        {/* Background Check Status */}
        {profile && (
          <Card className={`border-2 ${currentStatus.bg}`}>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className={`w-14 h-14 ${currentStatus.bg} rounded-full flex items-center justify-center`}>
                  <StatusIcon className={`w-7 h-7 ${currentStatus.color}`} />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900">Background Check Status</h3>
                  <p className={`text-sm font-medium ${currentStatus.color}`}>{currentStatus.label}</p>
                </div>
                {profile.background_check_status === 'pending' && (
                  <Button variant="outline" size="sm">
                    <FileText className="w-4 h-4 mr-2" />
                    View Details
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        )}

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
                    <div className={`w-12 h-12 ${stat.color} rounded-xl flex items-center justify-center mb-4`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <p className="text-2xl font-bold text-gray-900 mb-1">{stat.value}</p>
                    <p className="text-sm text-gray-600">{stat.label}</p>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>

        {/* Vehicle Info */}
        {profile && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Car className="w-5 h-5 text-[#15B46A]" />
                Your Vehicle
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <p className="text-sm text-gray-500 mb-1">Vehicle</p>
                  <p className="text-lg font-semibold text-gray-900">
                    {profile.vehicle_year} {profile.vehicle_make} {profile.vehicle_model}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Color</p>
                  <p className="text-lg font-semibold text-gray-900">{profile.vehicle_color}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">License Plate</p>
                  <p className="text-lg font-semibold text-gray-900">{profile.vehicle_plate}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Seats</p>
                  <p className="text-lg font-semibold text-gray-900">{profile.vehicle_seats} passengers</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Recent Trips */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Navigation className="w-5 h-5 text-[#15B46A]" />
              Recent Trips
            </CardTitle>
          </CardHeader>
          <CardContent>
            {rides.length === 0 ? (
              <div className="text-center py-12">
                <Car className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 mb-4">No trips yet</p>
                <p className="text-sm text-gray-400">Go online to start accepting ride requests</p>
              </div>
            ) : (
              <div className="space-y-4">
                {rides.slice(0, 5).map((ride) => (
                  <div
                    key={ride.id}
                    className="flex items-center gap-4 p-4 rounded-xl border border-gray-200 hover:border-[#15B46A] hover:shadow-md transition-all"
                  >
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                      ride.status === 'completed' ? 'bg-green-100' :
                      ride.status === 'in_progress' ? 'bg-blue-100' :
                      'bg-gray-100'
                    }`}>
                      <Navigation className={`w-6 h-6 ${
                        ride.status === 'completed' ? 'text-green-600' :
                        ride.status === 'in_progress' ? 'text-blue-600' :
                        'text-gray-600'
                      }`} />
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900">{ride.pickup_location}</p>
                      <p className="text-sm text-gray-500">to {ride.dropoff_location}</p>
                      <p className="text-xs text-gray-400 mt-1">
                        {new Date(ride.created_date).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-[#15B46A] text-lg">${ride.agreed_price}</p>
                      <p className="text-xs text-gray-500 capitalize">{ride.status.replace('_', ' ')}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* AI Chat Component */}
      <AIChat role="driver" />
    </>
  );
}
