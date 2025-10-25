import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Users, Car, Clock, CheckCircle, XCircle, Calendar, DollarSign,
  Settings, Globe, Building2, MapPin, FileText, Zap, Percent,
  Radio, Briefcase, Hotel, Star
} from "lucide-react";

// Import all admin components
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
  const [activeTab, setActiveTab] = useState("overview");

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
      
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        
        {/* Tabs Navigation */}
        <TabsList className="grid grid-cols-2 lg:grid-cols-6 gap-2 h-auto p-2 bg-gray-100">
          <TabsTrigger value="overview" className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="map" className="flex items-center gap-2">
            <MapPin className="w-4 h-4" />
            Live Map
          </TabsTrigger>
          <TabsTrigger value="users" className="flex items-center gap-2">
            <Users className="w-4 h-4" />
            Users
          </TabsTrigger>
          <TabsTrigger value="drivers" className="flex items-center gap-2">
            <Car className="w-4 h-4" />
            Drivers
          </TabsTrigger>
          <TabsTrigger value="trips" className="flex items-center gap-2">
            <Clock className="w-4 h-4" />
            Trips
          </TabsTrigger>
          <TabsTrigger value="more" className="flex items-center gap-2">
            <Settings className="w-4 h-4" />
            More
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Today's Requests</CardTitle>
                <Clock className="w-5 h-5 text-blue-500" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-gray-900">{stats.todayRequests}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Completed Requests</CardTitle>
                <CheckCircle className="w-5 h-5 text-green-500" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-gray-900">{stats.completedRequests}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Scheduled Requests</CardTitle>
                <Calendar className="w-5 h-5 text-purple-500" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-gray-900">{stats.scheduledRequests}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Cancelled Requests</CardTitle>
                <XCircle className="w-5 h-5 text-red-500" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-gray-900">{stats.cancelledRequests}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Total Users</CardTitle>
                <Users className="w-5 h-5 text-indigo-500" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-gray-900">{stats.totalUsers}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Total Drivers</CardTitle>
                <Car className="w-5 h-5 text-orange-500" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-gray-900">{stats.totalDrivers}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Online Drivers</CardTitle>
                <Car className="w-5 h-5 text-green-500" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-gray-900">{stats.onlineDrivers}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Today's Revenue</CardTitle>
                <DollarSign className="w-5 h-5 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-gray-900">${stats.todayRevenue.toFixed(2)}</div>
              </CardContent>
            </Card>

          </div>

          {/* Revenue Overview */}
          <Card>
            <CardHeader>
              <CardTitle>Revenue Overview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Today's Revenue</span>
                  <span className="text-2xl font-bold text-[#15B46A]">${stats.todayRevenue.toFixed(2)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Total Revenue</span>
                  <span className="text-2xl font-bold text-gray-900">${stats.totalRevenue.toFixed(2)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

        </TabsContent>

        {/* Map Tab */}
        <TabsContent value="map">
          <MapView />
        </TabsContent>

        {/* Users Tab */}
        <TabsContent value="users">
          <UserManagement />
        </TabsContent>

        {/* Drivers Tab */}
        <TabsContent value="drivers">
          <ServiceProviders />
        </TabsContent>

        {/* Trips Tab */}
        <TabsContent value="trips">
          <TripManagement />
        </TabsContent>

        {/* More Tab */}
        <TabsContent value="more">
          <Tabs defaultValue="dispatchers" className="space-y-4">
            <TabsList className="grid grid-cols-2 lg:grid-cols-4 gap-2">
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
              <TabsTrigger value="config">
                <Settings className="w-4 h-4 mr-2" />
                Configuration
              </TabsTrigger>
            </TabsList>

            <TabsContent value="dispatchers">
              <DispatchersManagement />
            </TabsContent>

            <TabsContent value="corporate">
              <CorporateManagement />
            </TabsContent>

            <TabsContent value="hotels">
              <HotelsManagement />
            </TabsContent>

            <TabsContent value="config">
              <Tabs defaultValue="settings" className="space-y-4">
                <TabsList className="grid grid-cols-2 lg:grid-cols-4 gap-2">
                  <TabsTrigger value="settings">Basic Settings</TabsTrigger>
                  <TabsTrigger value="services">Service Types</TabsTrigger>
                  <TabsTrigger value="locations">Locations</TabsTrigger>
                  <TabsTrigger value="content">Content</TabsTrigger>
                </TabsList>

                <TabsContent value="settings">
                  <BasicSettings />
                </TabsContent>

                <TabsContent value="services">
                  <Tabs defaultValue="types" className="space-y-4">
                    <TabsList>
                      <TabsTrigger value="types">Service Types</TabsTrigger>
                      <TabsTrigger value="association">Type & City</TabsTrigger>
                      <TabsTrigger value="promos">Promo Codes</TabsTrigger>
                    </TabsList>

                    <TabsContent value="types">
                      <ServiceTypes />
                    </TabsContent>

                    <TabsContent value="association">
                      <TypeCityAssociation />
                    </TabsContent>

                    <TabsContent value="promos">
                      <PromoCodes />
                    </TabsContent>
                  </Tabs>
                </TabsContent>

                <TabsContent value="locations">
                  <Tabs defaultValue="countries" className="space-y-4">
                    <TabsList>
                      <TabsTrigger value="countries">Countries</TabsTrigger>
                      <TabsTrigger value="cities">Cities</TabsTrigger>
                    </TabsList>

                    <TabsContent value="countries">
                      <CountryManagement />
                    </TabsContent>

                    <TabsContent value="cities">
                      <CityManagement />
                    </TabsContent>
                  </Tabs>
                </TabsContent>

                <TabsContent value="content">
                  <Tabs defaultValue="blog" className="space-y-4">
                    <TabsList>
                      <TabsTrigger value="blog">Blog & Events</TabsTrigger>
                      <TabsTrigger value="appearance">Appearance</TabsTrigger>
                      <TabsTrigger value="integrations">Integrations</TabsTrigger>
                    </TabsList>

                    <TabsContent value="blog">
                      <ContentManagement />
                    </TabsContent>

                    <TabsContent value="appearance">
                      <AppearanceManager />
                    </TabsContent>

                    <TabsContent value="integrations">
                      <IntegrationSettings />
                    </TabsContent>
                  </Tabs>
                </TabsContent>

              </Tabs>
            </TabsContent>

          </Tabs>
        </TabsContent>

      </Tabs>

    </div>
  );
}