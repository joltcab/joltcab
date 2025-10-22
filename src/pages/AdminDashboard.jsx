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
  Shield,
  Server,
  Activity,
  FileText,
  BarChart3,
} from "lucide-react";
import { motion } from "framer-motion";
import SystemStatus from "../components/admin/SystemStatus";
import UserManagement from "../components/admin/UserManagement";
import TripManagement from "../components/admin/TripManagement";
import FinancialOverview from "../components/admin/FinancialOverview";
import DriverVerification from "../components/admin/DriverVerification";
import SystemHealth from "../components/admin/SystemHealth";
import Analytics from "../components/admin/Analytics";
import SystemLogs from "../components/admin/SystemLogs";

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
          .reduce((sum, p) => sum + p.amount, 0),
        todayRevenue: payments
          .filter(p => p.status === 'completed' && 
            new Date(p.created_date).toDateString() === new Date().toDateString())
          .reduce((sum, p) => sum + p.amount, 0),
      };
    },
    refetchInterval: 30000, // Refresh every 30 seconds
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

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-gray-900 to-gray-800 rounded-3xl p-8 text-white shadow-xl"
      >
        <h1 className="text-3xl font-bold mb-2">Admin Dashboard 🛡️</h1>
        <p className="text-gray-300">Complete system overview and management</p>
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

      {/* Main Content Tabs */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="bg-white p-1 rounded-xl shadow-md flex-wrap h-auto">
          <TabsTrigger value="overview" className="flex items-center gap-2">
            <Activity className="w-4 h-4" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="users" className="flex items-center gap-2">
            <Users className="w-4 h-4" />
            Users
          </TabsTrigger>
          <TabsTrigger value="trips" className="flex items-center gap-2">
            <Car className="w-4 h-4" />
            Trips
          </TabsTrigger>
          <TabsTrigger value="drivers" className="flex items-center gap-2">
            <Shield className="w-4 h-4" />
            Drivers
          </TabsTrigger>
          <TabsTrigger value="financial" className="flex items-center gap-2">
            <DollarSign className="w-4 h-4" />
            Financial
          </TabsTrigger>
          <TabsTrigger value="analytics" className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4" />
            Analytics
          </TabsTrigger>
          <TabsTrigger value="logs" className="flex items-center gap-2">
            <FileText className="w-4 h-4" />
            Logs
          </TabsTrigger>
          <TabsTrigger value="system" className="flex items-center gap-2">
            <Server className="w-4 h-4" />
            System
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <SystemStatus stats={stats} />
          <Analytics stats={stats} />
        </TabsContent>

        <TabsContent value="users">
          <UserManagement />
        </TabsContent>

        <TabsContent value="trips">
          <TripManagement />
        </TabsContent>

        <TabsContent value="drivers">
          <DriverVerification />
        </TabsContent>

        <TabsContent value="financial">
          <FinancialOverview stats={stats} />
        </TabsContent>

        <TabsContent value="analytics">
          <Analytics stats={stats} />
        </TabsContent>

        <TabsContent value="logs">
          <SystemLogs />
        </TabsContent>

        <TabsContent value="system">
          <SystemHealth />
        </TabsContent>
      </Tabs>
    </div>
  );
}