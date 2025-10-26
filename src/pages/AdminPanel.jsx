
import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent } from "@/components/ui/card";
import {
  Users, Car, Settings, MapPin, DollarSign,
  Clock, CheckCircle, XCircle, Calendar,
  Menu, X, BarChart3, FileText, Palette,
  Globe, Bell, Briefcase, Hotel, Radio,
  Moon, Sun, LogOut, User
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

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
import AdminProfile from "../components/admin/AdminProfile";
import RoleManagement from "../components/admin/RoleManagement"; // New import
import AdminManagement from "../components/admin/AdminManagement"; // New import

export default function AdminPanel() {
  const [user, setUser] = useState(null);
  const [activeSection, setActiveSection] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [serviceTypesMenuOpen, setServiceTypesMenuOpen] = useState(false); // New state for submenu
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

    // Load dark mode preference
    const savedDarkMode = localStorage.getItem('adminDarkMode') === 'true';
    setDarkMode(savedDarkMode);
    if (savedDarkMode) {
      document.documentElement.classList.add('dark');
    }

    // Check if the current activeSection is within the service types submenu
    const serviceSubmenuIds = ['services', 'countries', 'cities', 'association'];
    if (serviceSubmenuIds.includes(activeSection)) {
      setServiceTypesMenuOpen(true);
    } else {
      setServiceTypesMenuOpen(false); // Close if another main section is active
    }

  }, [activeSection]); // Dependency array: run when activeSection changes or on mount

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

  const toggleDarkMode = () => {
    const newDarkMode = !darkMode;
    setDarkMode(newDarkMode);
    localStorage.setItem('adminDarkMode', newDarkMode.toString());

    if (newDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const handleLogout = async () => {
    try {
      await base44.auth.logout();
      window.location.href = '/';
    } catch (error) {
      console.error("Error logging out:", error);
    }
  };

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
    { id: 'profile', label: 'My Profile', icon: User },
    { id: 'users', label: 'Users', icon: Users },
    { id: 'drivers', label: 'Drivers', icon: Car },
    { id: 'trips', label: 'Trips', icon: MapPin },
    { id: 'map', label: 'Live Map', icon: Globe },
    { id: 'financials', label: 'Financials', icon: DollarSign },
    {
      id: 'service-types-menu',
      label: 'Service & Pricing', // This label remains 'Service & Pricing' as per previous context
      icon: Car,
      isSubmenu: true,
      submenuItems: [
        { id: 'services', label: 'Service Types' },
        { id: 'countries', label: 'Countries' },
        { id: 'cities', label: 'Cities' },
        { id: 'association', label: 'Type-City Association' } // Changed label here
      ]
    },
    { id: 'promos', label: 'Promo Codes', icon: DollarSign },
    { id: 'dispatchers', label: 'Dispatchers', icon: Radio },
    { id: 'corporate', label: 'Corporate', icon: Briefcase },
    { id: 'hotels', label: 'Hotels', icon: Hotel },
    { id: 'content', label: 'Content', icon: FileText },
    { id: 'appearance', label: 'Appearance', icon: Palette },
    { id: 'integrations', label: 'Integrations', icon: Settings },
    { id: 'roles', label: 'Roles & Permissions', icon: Users }, // New menu item
    { id: 'admins', label: 'Admin Users', icon: User },         // New menu item
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const renderContent = () => {
    switch (activeSection) {
      case 'dashboard':
        return (
          <div className="space-y-6">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Dashboard Overview</h2>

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
              <Card className="dark:bg-gray-800">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-3xl font-bold text-gray-900 dark:text-white">{stats.totalUsers}</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Total Users</p>
                    </div>
                    <Users className="w-12 h-12 text-blue-500" />
                  </div>
                </CardContent>
              </Card>

              <Card className="dark:bg-gray-800">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-3xl font-bold text-gray-900 dark:text-white">{stats.totalDrivers}</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Total Drivers</p>
                    </div>
                    <Car className="w-12 h-12 text-green-500" />
                  </div>
                </CardContent>
              </Card>

              <Card className="dark:bg-gray-800">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-3xl font-bold text-gray-900 dark:text-white">{stats.onlineDrivers}</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Online Now</p>
                    </div>
                    <div className="w-12 h-12 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center">
                      <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Revenue */}
            <Card className="dark:bg-gray-800">
              <CardContent className="p-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900 dark:to-green-800 p-6 rounded-xl">
                    <p className="text-sm text-green-700 dark:text-green-300 mb-2">Today's Revenue</p>
                    <p className="text-4xl font-bold text-green-900 dark:text-white">${stats.todayRevenue.toFixed(2)}</p>
                  </div>
                  <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900 dark:to-blue-800 p-6 rounded-xl">
                    <p className="text-sm text-blue-700 dark:text-blue-300 mb-2">Total Revenue</p>
                    <p className="text-4xl font-bold text-blue-900 dark:text-white">${stats.totalRevenue.toFixed(2)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        );
      case 'profile':
        return <AdminProfile user={user} onUpdate={loadUser} />;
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
      case 'roles': // New case
        return <RoleManagement />;
      case 'admins': // New case
        return <AdminManagement />;
      case 'settings':
        return <BasicSettings />;
      default:
        return <div>Select a section</div>;
    }
  };

  if (loading || !user) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-100 dark:bg-gray-900">
        <div className="w-12 h-12 border-4 border-[#15B46A] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className={`flex h-screen ${darkMode ? 'dark' : ''}`}>
      {/* Sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.aside
            initial={{ x: -300 }}
            animate={{ x: 0 }}
            exit={{ x: -300 }}
            className="w-64 bg-gradient-to-b from-[#15B46A] to-[#0F9456] dark:from-gray-800 dark:to-gray-900 text-white flex flex-col shadow-2xl"
          >
            {/* Logo */}
            <div className="p-6 border-b border-white/20 dark:border-gray-700">
              <div className="flex items-center gap-3">
                <img
                  src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68f7eae9d9887c2ac98e6d49/870b77da3_LogoAppjolt26.png"
                  alt="JoltCab"
                  className="h-10 w-10 rounded-lg"
                />
                <div>
                  <h1 className="text-xl font-bold">JoltCab</h1>
                  <p className="text-xs text-white/70 dark:text-gray-400">Admin Panel</p>
                </div>
              </div>
            </div>

            {/* Menu */}
            <nav className="flex-1 overflow-y-auto p-4">
              <div className="space-y-1">
                {menuItems.map((item) => {
                  const Icon = item.icon;

                  if (item.isSubmenu) {
                    return (
                      <div key={item.id}>
                        <button
                          onClick={() => setServiceTypesMenuOpen(!serviceTypesMenuOpen)}
                          className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-lg transition-all text-white/80 dark:text-gray-300 hover:bg-white/10 dark:hover:bg-gray-700 hover:text-white
                            ${serviceTypesMenuOpen || item.submenuItems.some(sub => sub.id === activeSection)
                              ? 'bg-[#0F9456] dark:bg-gray-700'
                              : ''}
                          `}
                        >
                          <div className="flex items-center gap-3">
                            <Icon className="w-5 h-5" />
                            <span>{item.label}</span>
                          </div>
                          <svg
                            className={`w-4 h-4 transition-transform ${serviceTypesMenuOpen ? 'rotate-180' : ''}`}
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                          </svg>
                        </button>

                        <AnimatePresence>
                          {serviceTypesMenuOpen && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.2 }}
                              className="ml-4 mt-1 space-y-1 overflow-hidden"
                            >
                              {item.submenuItems.map((subItem) => (
                                <button
                                  key={subItem.id}
                                  onClick={() => setActiveSection(subItem.id)}
                                  className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg transition-all text-sm ${
                                    activeSection === subItem.id
                                      ? 'bg-white text-[#15B46A] dark:bg-gray-700 dark:text-white shadow-lg font-semibold'
                                      : 'text-white/70 dark:text-gray-400 hover:bg-white/10 dark:hover:bg-gray-700 hover:text-white'
                                  }`}
                                >
                                  <span>• {subItem.label}</span>
                                </button>
                              ))}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  }

                  return (
                    <button
                      key={item.id}
                      onClick={() => setActiveSection(item.id)}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                        activeSection === item.id
                          ? 'bg-white text-[#15B46A] dark:bg-gray-700 dark:text-white shadow-lg font-semibold'
                          : 'text-white/80 dark:text-gray-300 hover:bg-white/10 dark:hover:bg-gray-700 hover:text-white'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </nav>

            {/* User Profile */}
            <div className="p-4 border-t border-white/20 dark:border-gray-700">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-white/10 dark:hover:bg-gray-700 transition-colors">
                    <Avatar className="w-10 h-10">
                      <AvatarImage src={user?.profile_image} />
                      <AvatarFallback className="bg-white/20 text-white">
                        {user?.full_name?.charAt(0) || user?.email?.charAt(0) || 'A'}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 text-left">
                      <p className="text-sm font-semibold text-white">{user?.full_name || user?.email}</p>
                      <p className="text-xs text-white/70 dark:text-gray-400">Administrator</p>
                    </div>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuItem
                    className="cursor-pointer"
                    onClick={() => setActiveSection('profile')}
                  >
                    <User className="w-4 h-4 mr-2" />
                    Profile Settings
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={toggleDarkMode} className="cursor-pointer">
                    {darkMode ? <Sun className="w-4 h-4 mr-2" /> : <Moon className="w-4 h-4 mr-2" />}
                    {darkMode ? 'Light Mode' : 'Dark Mode'}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} className="cursor-pointer text-red-600">
                    <LogOut className="w-4 h-4 mr-2" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden bg-gray-100 dark:bg-gray-900">
        {/* Header */}
        <header className="bg-white dark:bg-gray-800 shadow-sm p-4 flex items-center justify-between border-b border-gray-200 dark:border-gray-700">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
          >
            {sidebarOpen ? <X className="w-6 h-6 text-gray-600 dark:text-gray-300" /> : <Menu className="w-6 h-6 text-gray-600 dark:text-gray-300" />}
          </button>

          <div className="flex items-center gap-4">
            <button
              onClick={toggleDarkMode}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            >
              {darkMode ? <Sun className="w-5 h-5 text-gray-600 dark:text-gray-300" /> : <Moon className="w-5 h-5 text-gray-600 dark:text-gray-300" />}
            </button>
            <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg relative">
              <Bell className="w-5 h-5 text-gray-600 dark:text-gray-300" />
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
