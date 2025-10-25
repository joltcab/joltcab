import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent } from "@/components/ui/card";
import { 
  Users, Car, Settings, MapPin, DollarSign, 
  Clock, CheckCircle, XCircle, Calendar,
  Menu, X, BarChart3, FileText, Palette,
  Globe, Bell, Briefcase, Hotel, Radio
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

// Import components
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
  const [activeSection, setActiveSection] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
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

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
    { id: 'users', label: 'Users', icon: Users },
    { id: 'drivers', label: 'Drivers', icon: Car },
    { id: 'trips', label: 'Trips', icon: MapPin },
    { id: 'map', label: 'Live Map', icon: Globe },
    { id: 'financials', label: 'Financials', icon: DollarSign },
    { id: 'services', label: 'Service Types', icon: Car },
    { id: 'countries', label: 'Countries', icon: Globe },
    { id: 'cities', label: 'Cities', icon: MapPin },
    { id: 'association', label: 'Type-City', icon: FileText },
    { id: 'promos', label: 'Promo Codes', icon: DollarSign },
    { id: 'dispatchers', label: 'Dispatchers', icon: Radio },
    { id: 'corporate', label: 'Corporate', icon: Briefcase },
    { id: 'hotels', label: 'Hotels', icon: Hotel },
    { id: 'content', label: 'Content', icon: FileText },
    { id: 'appearance', label: 'Appearance', icon: Palette },
    { id: 'integrations', label: 'Integrations', icon: Settings },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const renderContent = () => {
    switch (activeSection) {
      case 'dashboard':
        return (
          <div className="space-y-6">
            <h2 className="text-3xl font-bold text-gray-900">Dashboard Overview</h2>
            
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-0">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <Clock className="w-8 h-8 opacity-80" />
                    <span className="text-3xl font-bold">{stats.todayRequests}</span>
                  </div>
                  <p className="text-sm opacity-90">Today's Requests</p>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white border-0">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <CheckCircle className="w-8 h-8 opacity-80" />
                    <span className="text-3xl font-bold">{stats.completedRequests}</span>
                  </div>
                  <p className="text-sm opacity-90">Completed</p>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white border-0">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <Calendar className="w-8 h-8 opacity-80" />
                    <span className="text-3xl font-bold">{stats.scheduledRequests}</span>
                  </div>
                  <p className="text-sm opacity-90">Scheduled</p>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-red-500 to-red-600 text-white border-0">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <XCircle className="w-8 h-8 opacity-80" />
                    <span className="text-3xl font-bold">{stats.cancelledRequests}</span>
                  </div>
                  <p className="text-sm opacity-90">Cancelled</p>
                </CardContent>
              </Card>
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
                      <p className="text-sm text-gray-600 mt-1">Online Now</p>
                    </div>
                    <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                      <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Revenue */}
            <Card>
              <CardContent className="p-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-xl">
                    <p className="text-sm text-green-700 mb-2">Today's Revenue</p>
                    <p className="text-4xl font-bold text-green-900">${stats.todayRevenue.toFixed(2)}</p>
                  </div>
                  <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-xl">
                    <p className="text-sm text-blue-700 mb-2">Total Revenue</p>
                    <p className="text-4xl font-bold text-blue-900">${stats.totalRevenue.toFixed(2)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        );
      case 'users':
        return <UserManagement />;
      case 'drivers':
        return <ServiceProviders />;
      case 'trips':
        return <TripManagement />;
      case 'map':
        return <MapView />;
      case 'financials':
        return <FinancialOverview />;
      case 'services':
        return <ServiceTypes />;
      case 'countries':
        return <CountryManagement />;
      case 'cities':
        return <CityManagement />;
      case 'association':
        return <TypeCityAssociation />;
      case 'promos':
        return <PromoCodes />;
      case 'dispatchers':
        return <DispatchersManagement />;
      case 'corporate':
        return <CorporateManagement />;
      case 'hotels':
        return <HotelsManagement />;
      case 'content':
        return <ContentManagement />;
      case 'appearance':
        return <AppearanceManager />;
      case 'integrations':
        return <IntegrationSettings />;
      case 'settings':
        return <BasicSettings />;
      default:
        return <div>Select a section</div>;
    }
  };

  if (loading || !user) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-100">
        <div className="w-12 h-12 border-4 border-[#15B46A] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.aside
            initial={{ x: -300 }}
            animate={{ x: 0 }}
            exit={{ x: -300 }}
            className="w-64 bg-gradient-to-b from-[#15B46A] to-[#0F9456] text-white flex flex-col shadow-2xl"
          >
            {/* Logo */}
            <div className="p-6 border-b border-white/20">
              <div className="flex items-center gap-3">
                <img
                  src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68f7eae9d9887c2ac98e6d49/870b77da8_LogoAppjolt26.png"
                  alt="JoltCab"
                  className="h-10 w-10 rounded-lg"
                />
                <div>
                  <h1 className="text-xl font-bold">JoltCab</h1>
                  <p className="text-xs text-white/70">Admin Panel</p>
                </div>
              </div>
            </div>

            {/* Menu */}
            <nav className="flex-1 overflow-y-auto p-4">
              <div className="space-y-1">
                {menuItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setActiveSection(item.id)}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                        activeSection === item.id
                          ? 'bg-white text-[#15B46A] shadow-lg font-semibold'
                          : 'text-white/80 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </nav>

            {/* User Info */}
            <div className="p-4 border-t border-white/20">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                  <Users className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold">{user?.full_name || user?.email}</p>
                  <p className="text-xs text-white/70">Administrator</p>
                </div>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-white shadow-sm p-4 flex items-center justify-between">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
          
          <div className="flex items-center gap-4">
            <button className="p-2 hover:bg-gray-100 rounded-lg relative">
              <Bell className="w-5 h-5 text-gray-600" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
            </button>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-6">
          {renderContent()}
        </main>
      </div>
    </div>
  );
}