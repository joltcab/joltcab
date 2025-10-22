import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Users,
  Car,
  DollarSign,
  AlertCircle,
  Activity,
} from "lucide-react";
import { motion } from "framer-motion";

export default function AdminDashboard() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const userData = await base44.auth.me();
      if (userData.role !== 'admin') {
        window.location.href = '/';
      }
      setUser(userData);
    } catch (error) {
      console.error("Error loading user");
    }
  };

  // Fetch dashboard data
  const { data: stats } = useQuery({
    queryKey: ['adminStats'],
    queryFn: async () => {
      const users = await base44.entities.User.list();
      const trips = await base44.entities.Ride.list();
      const payments = await base44.entities.Transaction.list();
      const drivers = await base44.entities.DriverProfile.list();
      
      return {
        totalUsers: users.length,
        activeUsers: users.filter(u => u.status === 'active').length,
        totalDrivers: drivers.length,
        pendingDrivers: drivers.filter(d => d.background_check_status === 'pending').length,
        totalTrips: trips.length,
        activeTrips: trips.filter(t => ['requested', 'negotiating', 'accepted', 'in_progress'].includes(t.status)).length,
        completedTrips: trips.filter(t => t.status === 'completed').length,
        totalRevenue: payments
          .filter(p => p.status === 'completed')
          .reduce((sum, p) => sum + (p.amount || 0), 0),
        todayRevenue: payments
          .filter(p => p.status === 'completed' && 
            new Date(p.created_date).toDateString() === new Date().toDateString())
          .reduce((sum, p) => sum + (p.amount || 0), 0),
      };
    },
    refetchInterval: 30000,
  });

  const quickStats = [
    {
      title: "Total Users",
      value: stats?.totalUsers || 0,
      change: "+12%",
      icon: Users,
      color: "bg-blue-500",
    },
    {
      title: "Active Trips",
      value: stats?.activeTrips || 0,
      change: "+5%",
      icon: Car,
      color: "bg-green-500",
    },
    {
      title: "Today's Revenue",
      value: `$${(stats?.todayRevenue || 0).toFixed(2)}`,
      change: "+18%",
      icon: DollarSign,
      color: "bg-purple-500",
    },
    {
      title: "Pending Drivers",
      value: stats?.pendingDrivers || 0,
      change: "Needs review",
      icon: AlertCircle,
      color: "bg-orange-500",
    },
  ];

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-gray-900 to-gray-800 rounded-3xl p-8 text-white shadow-xl"
      >
        <h1 className="text-3xl font-bold mb-2">Admin Dashboard 🛡️</h1>
        <p className="text-gray-300">Welcome back, {user.full_name}</p>
      </motion.div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {quickStats.map((stat, index) => {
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
                  <div className="flex items-center justify-between mb-4">
                    <div className={`w-12 h-12 ${stat.color} rounded-xl flex items-center justify-center`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <span className="text-sm text-green-600 font-medium">{stat.change}</span>
                  </div>
                  <p className="text-3xl font-bold text-gray-900 mb-1">{stat.value}</p>
                  <p className="text-sm text-gray-600">{stat.title}</p>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Simple Tabs */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="bg-white p-1 rounded-xl shadow-md">
          <TabsTrigger value="overview">
            <Activity className="w-4 h-4 mr-2" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="users">
            <Users className="w-4 h-4 mr-2" />
            Users
          </TabsTrigger>
          <TabsTrigger value="trips">
            <Car className="w-4 h-4 mr-2" />
            Trips
          </TabsTrigger>
          <TabsTrigger value="drivers">
            <Car className="w-4 h-4 mr-2" />
            Drivers
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <Card>
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-4">System Overview</h2>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-gray-600">Total Users</p>
                  <p className="text-3xl font-bold">{stats?.totalUsers || 0}</p>
                </div>
                <div>
                  <p className="text-gray-600">Total Trips</p>
                  <p className="text-3xl font-bold">{stats?.totalTrips || 0}</p>
                </div>
                <div>
                  <p className="text-gray-600">Active Trips</p>
                  <p className="text-3xl font-bold text-green-600">{stats?.activeTrips || 0}</p>
                </div>
                <div>
                  <p className="text-gray-600">Total Revenue</p>
                  <p className="text-3xl font-bold text-purple-600">
                    ${(stats?.totalRevenue || 0).toFixed(2)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="users">
          <UsersTab />
        </TabsContent>

        <TabsContent value="trips">
          <TripsTab />
        </TabsContent>

        <TabsContent value="drivers">
          <DriversTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}

// Simple Users Tab Component
function UsersTab() {
  const { data: users = [], isLoading } = useQuery({
    queryKey: ['allUsers'],
    queryFn: () => base44.entities.User.list('-created_date', 50),
  });

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-12 text-center">
          <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading users...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="p-6">
        <h2 className="text-2xl font-bold mb-4">Users ({users.length})</h2>
        <div className="space-y-3">
          {users.map((user) => (
            <div
              key={user.id}
              className="flex items-center justify-between p-4 border border-gray-200 rounded-xl hover:border-blue-300 transition-all"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-semibold">
                  {user.full_name?.charAt(0) || "U"}
                </div>
                <div>
                  <p className="font-semibold text-gray-900">{user.full_name || "Unknown"}</p>
                  <p className="text-sm text-gray-600">{user.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                  user.role === 'admin' ? 'bg-red-100 text-red-800' :
                  user.role === 'driver' ? 'bg-green-100 text-green-800' :
                  'bg-blue-100 text-blue-800'
                }`}>
                  {user.role}
                </span>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                  user.status === 'active' ? 'bg-green-100 text-green-800' :
                  user.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-red-100 text-red-800'
                }`}>
                  {user.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

// Simple Trips Tab Component
function TripsTab() {
  const { data: trips = [], isLoading } = useQuery({
    queryKey: ['allTrips'],
    queryFn: () => base44.entities.Ride.list('-created_date', 50),
  });

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-12 text-center">
          <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading trips...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="p-6">
        <h2 className="text-2xl font-bold mb-4">Recent Trips ({trips.length})</h2>
        <div className="space-y-3">
          {trips.map((trip) => (
            <div
              key={trip.id}
              className="flex items-center justify-between p-4 border border-gray-200 rounded-xl hover:border-blue-300 transition-all"
            >
              <div className="flex-1">
                <p className="font-semibold text-gray-900">{trip.pickup_location}</p>
                <p className="text-sm text-gray-600">→ {trip.dropoff_location}</p>
                <p className="text-xs text-gray-500 mt-1">{trip.passenger_email}</p>
              </div>
              <div className="text-right">
                {trip.agreed_price && (
                  <p className="text-lg font-bold text-green-600">${trip.agreed_price}</p>
                )}
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                  trip.status === 'completed' ? 'bg-green-100 text-green-800' :
                  trip.status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                  trip.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                  'bg-yellow-100 text-yellow-800'
                }`}>
                  {trip.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

// Simple Drivers Tab Component
function DriversTab() {
  const { data: drivers = [], isLoading } = useQuery({
    queryKey: ['driverProfiles'],
    queryFn: () => base44.entities.DriverProfile.list('-created_date', 50),
  });

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-12 text-center">
          <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading drivers...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="p-6">
        <h2 className="text-2xl font-bold mb-4">Drivers ({drivers.length})</h2>
        <div className="space-y-3">
          {drivers.map((driver) => (
            <div
              key={driver.id}
              className="flex items-center justify-between p-4 border border-gray-200 rounded-xl hover:border-blue-300 transition-all"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-blue-500 rounded-full flex items-center justify-center text-white font-semibold">
                  {driver.user_email?.charAt(0).toUpperCase() || "D"}
                </div>
                <div>
                  <p className="font-semibold text-gray-900">{driver.user_email}</p>
                  <p className="text-sm text-gray-600">
                    {driver.vehicle_make} {driver.vehicle_model} - {driver.vehicle_plate}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                  driver.background_check_status === 'approved' ? 'bg-green-100 text-green-800' :
                  driver.background_check_status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-red-100 text-red-800'
                }`}>
                  {driver.background_check_status}
                </span>
                <span className="text-sm text-gray-600">
                  ⭐ {driver.rating || 5}/5
                </span>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}