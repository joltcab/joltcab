import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Users, Car, MapPin, DollarSign, TrendingUp, Clock,
  Calendar, AlertCircle, CheckCircle, XCircle, Building2,
  FileText, Settings, Globe, Briefcase, Hotel, Radio,
  BarChart3, Package, Percent, CreditCard
} from "lucide-react";
import { motion } from "framer-motion";

// Import existing components
import SystemStatus from "../components/admin/SystemStatus";
import UserManagement from "../components/admin/UserManagement";
import ServiceProviders from "../components/admin/ServiceProviders";
import TripManagement from "../components/admin/TripManagement";
import FinancialOverview from "../components/admin/FinancialOverview";
import BasicSettings from "../components/admin/BasicSettings";
import ServiceTypes from "../components/admin/ServiceTypes";
import CountryManagement from "../components/admin/CountryManagement";
import CityManagement from "../components/admin/CityManagement";
import TypeCityAssociation from "../components/admin/TypeCityAssociation";
import PromoCodes from "../components/admin/PromoCodes";
import IntegrationSettings from "../components/admin/IntegrationSettings";
import ContentManagement from "../components/admin/ContentManagement";
import AppearanceManager from "../components/admin/AppearanceManager";
import DispatchersManagement from "../components/admin/DispatchersManagement";
import CorporateManagement from "../components/admin/CorporateManagement";
import HotelsManagement from "../components/admin/HotelsManagement";
import MapView from "../components/admin/MapView";

export default function AdminPanel() {
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({
    todayRequests: 0,
    completedRequests: 0,
    scheduledRequests: 0,
    cancelledRequests: 0,
    totalUsers: 0,
    totalDrivers: 0,
    onlineDrivers: 0,
    todayRevenue: 0,
    totalRevenue: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUser();
    loadStats();
  }, []);

  const loadUser = async () => {
    try {
      const userData = await base44.auth.me();
      if (userData.role !== 'admin') {
        window.location.href = '/';
        return;
      }
      setUser(userData);
    } catch (error) {
      console.error("Error loading user:", error);
      window.location.href = '/';
    }
  };

  const loadStats = async () => {
    try {
      const [rides, users, drivers] = await Promise.all([
        base44.entities.Ride.list(),
        base44.entities.User.filter({ role: 'user' }),
        base44.entities.DriverProfile.list()
      ]);

      const today = new Date().toISOString().split('T')[0];
      
      const todayRides = rides.filter(r => r.created_date?.startsWith(today));
      const completed = rides.filter(r => r.status === 'completed');
      const scheduled = rides.filter(r => r.status === 'requested' && r.scheduled_date);
      const cancelled = rides.filter(r => r.status === 'cancelled');
      const online = drivers.filter(d => d.is_online);

      const todayRevenue = todayRides
        .filter(r => r.status === 'completed')
        .reduce((sum, r) => sum + (r.agreed_price || 0), 0);

      const totalRevenue = completed.reduce((sum, r) => sum + (r.agreed_price || 0), 0);

      setStats({
        todayRequests: todayRides.length,
        completedRequests: completed.length,
        scheduledRequests: scheduled.length,
        cancelledRequests: cancelled.length,
        totalUsers: users.length,
        totalDrivers: drivers.length,
        onlineDrivers: online.length,
        todayRevenue: todayRevenue,
        totalRevenue: totalRevenue
      });
    } catch (error) {
      console.error("Error loading stats:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-12 h-12 border-4 border-[#15B46A] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-gray-900 to-gray-800 rounded-2xl p-6 text-white shadow-xl"
      >
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">Admin Panel</h1>
            <p className="text-gray-300">Complete system management and monitoring</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center">
              <span className="text-2xl">👑</span>
            </div>
            <div>
              <p className="font-semibold">{user.full_name}</p>
              <p className="text-sm text-gray-300">Administrator</p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-0">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <Clock className="w-8 h-8 opacity-80" />
                <span className="text-3xl font-bold">{stats.todayRequests}</span>
              </div>
              <p className="text-sm opacity-90">Today's Requests</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white border-0">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <CheckCircle className="w-8 h-8 opacity-80" />
                <span className="text-3xl font-bold">{stats.completedRequests}</span>
              </div>
              <p className="text-sm opacity-90">Completed Requests</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white border-0">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <Calendar className="w-8 h-8 opacity-80" />
                <span className="text-3xl font-bold">{stats.scheduledRequests}</span>
              </div>
              <p className="text-sm opacity-90">Scheduled Requests</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <Card className="bg-gradient-to-br from-red-500 to-red-600 text-white border-0">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <XCircle className="w-8 h-8 opacity-80" />
                <span className="text-3xl font-bold">{stats.cancelledRequests}</span>
              </div>
              <p className="text-sm opacity-90">Cancelled Requests</p>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* User Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-3xl font-bold text-gray-900">{stats.totalUsers}</p>
                <p className="text-sm text-gray-600 mt-1">Total Users</p>
              </div>
              <Users className="w-12 h-12 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-3xl font-bold text-gray-900">{stats.totalDrivers}</p>
                <p className="text-sm text-gray-600 mt-1">Total Drivers</p>
              </div>
              <Car className="w-12 h-12 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-3xl font-bold text-gray-900">{stats.onlineDrivers}</p>
                <p className="text-sm text-gray-600 mt-1">Online Drivers</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Revenue Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-green-600" />
            Revenue Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-xl border border-green-200">
              <p className="text-sm text-green-700 mb-2">Today's Revenue</p>
              <p className="text-4xl font-bold text-green-900">
                ${stats.todayRevenue.toFixed(2)}
              </p>
            </div>
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-xl border border-blue-200">
              <p className="text-sm text-blue-700 mb-2">Total Revenue</p>
              <p className="text-4xl font-bold text-blue-900">
                ${stats.totalRevenue.toFixed(2)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Tabs */}
      <Tabs defaultValue="dashboard" className="w-full">
        <TabsList className="grid w-full grid-cols-4 lg:grid-cols-8 gap-2">
          <TabsTrigger value="dashboard">
            <BarChart3 className="w-4 h-4 mr-2" />
            Dashboard
          </TabsTrigger>
          <TabsTrigger value="map">
            <MapPin className="w-4 h-4 mr-2" />
            Live Map
          </TabsTrigger>
          <TabsTrigger value="users">
            <Users className="w-4 h-4 mr-2" />
            Users
          </TabsTrigger>
          <TabsTrigger value="drivers">
            <Car className="w-4 h-4 mr-2" />
            Drivers
          </TabsTrigger>
          <TabsTrigger value="trips">
            <MapPin className="w-4 h-4 mr-2" />
            Trips
          </TabsTrigger>
          <TabsTrigger value="content">
            <FileText className="w-4 h-4 mr-2" />
            Content
          </TabsTrigger>
          <TabsTrigger value="config">
            <Package className="w-4 h-4 mr-2" />
            Config
          </TabsTrigger>
          <TabsTrigger value="settings">
            <Settings className="w-4 h-4 mr-2" />
            Settings
          </TabsTrigger>
        </TabsList>

        <TabsContent value="dashboard" className="space-y-4 mt-6">
          <SystemStatus />
          <FinancialOverview />
        </TabsContent>

        <TabsContent value="map" className="mt-6">
          <MapView />
        </TabsContent>

        <TabsContent value="users" className="space-y-4 mt-6">
          <UserManagement />
          
          <Tabs defaultValue="dispatchers" className="mt-6">
            <TabsList>
              <TabsTrigger value="dispatchers">
                <Radio className="w-4 h-4 mr-2" />
                Dispatchers
              </TabsTrigger>
              <TabsTrigger value="corporate">
                <Briefcase className="w-4 h-4 mr-2" />
                Corporate
              </TabsTrigger>
              <TabsTrigger value="hotels">
                <Hotel className="w-4 h-4 mr-2" />
                Hotels
              </TabsTrigger>
            </TabsList>

            <TabsContent value="dispatchers" className="mt-4">
              <DispatchersManagement />
            </TabsContent>

            <TabsContent value="corporate" className="mt-4">
              <CorporateManagement />
            </TabsContent>

            <TabsContent value="hotels" className="mt-4">
              <HotelsManagement />
            </TabsContent>
          </Tabs>
        </TabsContent>

        <TabsContent value="drivers" className="mt-6">
          <ServiceProviders />
        </TabsContent>

        <TabsContent value="trips" className="mt-6">
          <TripManagement />
        </TabsContent>

        <TabsContent value="content" className="space-y-4 mt-6">
          <Tabs defaultValue="blog" className="w-full">
            <TabsList>
              <TabsTrigger value="blog">Blog & Events</TabsTrigger>
              <TabsTrigger value="appearance">Appearance</TabsTrigger>
            </TabsList>

            <TabsContent value="blog" className="mt-4">
              <ContentManagement />
            </TabsContent>

            <TabsContent value="appearance" className="mt-4">
              <AppearanceManager />
            </TabsContent>
          </Tabs>
        </TabsContent>

        <TabsContent value="config" className="space-y-4 mt-6">
          <Tabs defaultValue="services" className="w-full">
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="services">
                <Car className="w-4 h-4 mr-2" />
                Services
              </TabsTrigger>
              <TabsTrigger value="countries">
                <Globe className="w-4 h-4 mr-2" />
                Countries
              </TabsTrigger>
              <TabsTrigger value="cities">
                <Building2 className="w-4 h-4 mr-2" />
                Cities
              </TabsTrigger>
              <TabsTrigger value="association">
                <MapPin className="w-4 h-4 mr-2" />
                Association
              </TabsTrigger>
              <TabsTrigger value="promos">
                <Percent className="w-4 h-4 mr-2" />
                Promos
              </TabsTrigger>
            </TabsList>

            <TabsContent value="services" className="mt-4">
              <ServiceTypes />
            </TabsContent>

            <TabsContent value="countries" className="mt-4">
              <CountryManagement />
            </TabsContent>

            <TabsContent value="cities" className="mt-4">
              <CityManagement />
            </TabsContent>

            <TabsContent value="association" className="mt-4">
              <TypeCityAssociation />
            </TabsContent>

            <TabsContent value="promos" className="mt-4">
              <PromoCodes />
            </TabsContent>
          </Tabs>
        </TabsContent>

        <TabsContent value="settings" className="space-y-4 mt-6">
          <Tabs defaultValue="basic" className="w-full">
            <TabsList>
              <TabsTrigger value="basic">Basic Settings</TabsTrigger>
              <TabsTrigger value="integrations">Integration Settings</TabsTrigger>
            </TabsList>

            <TabsContent value="basic" className="mt-4">
              <BasicSettings />
            </TabsContent>

            <TabsContent value="integrations" className="mt-4">
              <IntegrationSettings />
            </TabsContent>
          </Tabs>
        </TabsContent>
      </Tabs>
    </div>
  );
}