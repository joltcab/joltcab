import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Car, Users, Briefcase, Hotel, Radio, Menu, X, Home,
  User, LogOut, Wallet, History, Settings, MessageCircle,
  BarChart3, Bell, MapPin, CreditCard, Star, DollarSign, TrendingUp,
  Globe, Building2, FileText, Zap, Navigation, Clock, Gift, Percent,
  ChevronDown, ChevronRight
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import NotificationCenter from './components/notifications/NotificationCenter';
import { I18nProvider } from './components/i18n/useTranslation';

export default function Layout({ children, currentPageName }) {
  const [user, setUser] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [expandedMenus, setExpandedMenus] = useState({});

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);
    } catch (error) {
      console.log("Not logged in");
    }
  };

  const handleLogout = () => {
    base44.auth.logout();
  };

  const toggleSubmenu = (menuId) => {
    setExpandedMenus(prev => ({
      ...prev,
      [menuId]: !prev[menuId]
    }));
  };

  // Páginas sin layout (landing pages públicas)
  const noLayoutPages = [
    "Home", "Blog", "BlogPost", "Events", "Event", "Page", 
    "PassengerAuth", "DriverRegister", "CorporateRegister", 
    "HotelRegister", "DispatcherRegister", "PartnerRegister",
    "CompleteVerification", "Register", "VerificationPending",
    "TestAuth", "BusinessPlan", "PWASetup"
  ];
  
  if (noLayoutPages.includes(currentPageName)) {
    return (
      <I18nProvider>
        {children}
      </I18nProvider>
    );
  }

  // Si no hay usuario logueado, redirigir
  if (!user) {
    return (
      <I18nProvider>
        <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-[#15B46A] to-[#0F9456]">
          <div className="text-center text-white">
            <div className="w-20 h-20 border-4 border-white border-t-transparent rounded-full animate-spin mx-auto mb-6"></div>
            <p className="text-xl font-semibold">Loading...</p>
          </div>
        </div>
      </I18nProvider>
    );
  }

  // Menús según rol
  const menuItems = {
    user: [
      { id: "UserDashboard", label: "Dashboard", icon: Home },
      { id: "RideHistory", label: "My Rides", icon: History },
      { id: "Wallet", label: "Wallet", icon: Wallet },
      { id: "PaymentMethods", label: "Payments", icon: CreditCard },
      { id: "Profile", label: "Profile", icon: User },
      { id: "Support", label: "Support", icon: MessageCircle },
    ],
    driver: [
      { id: "DriverDashboard", label: "Dashboard", icon: Home },
      { id: "RideHistory", label: "My Trips", icon: History },
      { id: "DriverEarnings", label: "Earnings", icon: DollarSign },
      { id: "DriverPayments", label: "Payments", icon: CreditCard },
      { id: "VehicleManagement", label: "My Vehicles", icon: Car },
      { id: "Wallet", label: "Wallet", icon: Wallet },
      { id: "Profile", label: "Profile", icon: User },
      { id: "Support", label: "Support", icon: MessageCircle },
    ],
    corporate: [
      { id: "CorporateDashboard", label: "Dashboard", icon: Home },
      { id: "RideHistory", label: "Company Rides", icon: History },
      { id: "Wallet", label: "Billing", icon: Wallet },
      { id: "Profile", label: "Profile", icon: User },
      { id: "Support", label: "Support", icon: MessageCircle },
    ],
    hotel: [
      { id: "HotelDashboard", label: "Dashboard", icon: Home },
      { id: "RideHistory", label: "Guest Rides", icon: History },
      { id: "Wallet", label: "Billing", icon: Wallet },
      { id: "Profile", label: "Profile", icon: User },
      { id: "Support", label: "Support", icon: MessageCircle },
    ],
    dispatcher: [
      { id: "DispatcherDashboard", label: "Dashboard", icon: Home },
      { id: "RideHistory", label: "Dispatched Rides", icon: History },
      { id: "Wallet", label: "Earnings", icon: Wallet },
      { id: "Profile", label: "Profile", icon: User },
      { id: "Support", label: "Support", icon: MessageCircle },
    ],
    partner: [
      { id: "PartnerDashboard", label: "Dashboard", icon: Home },
      { id: "PartnerProviders", label: "Drivers", icon: Users },
      { id: "PartnerVehicles", label: "Vehicles", icon: Car },
      { id: "PartnerEarnings", label: "Earnings", icon: TrendingUp },
      { id: "PartnerWallet", label: "Wallet", icon: Wallet },
      { id: "PartnerBankDetails", label: "Bank Details", icon: CreditCard },
      { id: "PartnerReferrals", label: "Referrals", icon: Users },
      { id: "PartnerProfile", label: "Profile", icon: User },
      { id: "Support", label: "Support", icon: MessageCircle },
    ],
    admin: [
      { 
        id: "overview", 
        label: "OVERVIEW", 
        isCategory: true
      },
      { id: "AdminPanel", label: "Dashboard", icon: BarChart3 },
      { id: "MapView", label: "Live Map", icon: MapPin },
      
      { 
        id: "users-providers", 
        label: "USERS & PROVIDERS", 
        isCategory: true
      },
      { id: "UserManagement", label: "Users", icon: Users },
      { id: "ProviderManagement", label: "Drivers", icon: Car },
      { 
        id: "submenu-special", 
        label: "Dispatchers", 
        icon: Radio,
        hasSubmenu: true,
        items: [
          { id: "DispatchersManagement", label: "Dispatchers", icon: Radio },
          { id: "CorporateManagement", label: "Corporate", icon: Briefcase },
          { id: "HotelsManagement", label: "Hotels", icon: Hotel },
        ]
      },
      
      { 
        id: "operations", 
        label: "OPERATIONS", 
        isCategory: true
      },
      { id: "TripManagement", label: "Trips", icon: Navigation },
      
      { 
        id: "content", 
        label: "CONTENT", 
        isCategory: true
      },
      { id: "ContentManagement", label: "Blog & Events", icon: FileText },
      { id: "AppearanceManager", label: "Appearance", icon: Star },
      
      { 
        id: "service-config", 
        label: "SERVICE CONFIG", 
        isCategory: true
      },
      { id: "AdminServiceTypes", label: "Service Types", icon: Car },
      { id: "AdminCountries", label: "Countries", icon: Globe },
      { id: "AdminCities", label: "Cities", icon: Building2 },
      { id: "TypeCityAssociation", label: "Type & City Config", icon: MapPin },
      { id: "AdminPromoCodes", label: "Promo Codes", icon: Percent },
      
      { 
        id: "settings", 
        label: "SETTINGS", 
        isCategory: true
      },
      { id: "AdminSettings", label: "Basic Settings", icon: Settings },
      { id: "IntegrationSettings", label: "Integration Settings", icon: Zap },
    ],
  };

  const currentMenu = menuItems[user.role] || menuItems.user;

  // Render menu item (with or without submenu)
  const renderMenuItem = (item) => {
    // Category header
    if (item.isCategory) {
      return (
        <div key={item.id} className="px-6 py-3 text-xs font-bold text-gray-400 uppercase tracking-wider mt-4 first:mt-0">
          {item.label}
        </div>
      );
    }

    // Submenu item
    if (item.hasSubmenu) {
      const isExpanded = expandedMenus[item.id];
      const Icon = item.icon;
      
      return (
        <div key={item.id}>
          <button
            onClick={() => toggleSubmenu(item.id)}
            className="w-full flex items-center justify-between px-6 py-3 text-gray-700 hover:bg-gray-100 transition-colors"
          >
            <div className="flex items-center gap-3">
              <Icon className="w-5 h-5" />
              <span className="font-medium">{item.label}</span>
            </div>
            {isExpanded ? (
              <ChevronDown className="w-4 h-4" />
            ) : (
              <ChevronRight className="w-4 h-4" />
            )}
          </button>
          
          <AnimatePresence>
            {isExpanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden bg-gray-50"
              >
                {item.items.map(subItem => {
                  const SubIcon = subItem.icon;
                  const isActive = currentPageName === subItem.id;
                  return (
                    <Link
                      key={subItem.id}
                      to={createPageUrl(subItem.id)}
                      className={`
                        flex items-center gap-3 px-6 py-3 pl-14 transition-colors
                        ${isActive
                          ? 'bg-[#15B46A] text-white font-semibold'
                          : 'text-gray-700 hover:bg-gray-200'
                        }
                      `}
                    >
                      <SubIcon className="w-4 h-4" />
                      <span className="text-sm">{subItem.label}</span>
                    </Link>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      );
    }

    // Simple menu item
    const Icon = item.icon;
    const isActive = currentPageName === item.id;
    return (
      <Link
        key={item.id}
        to={createPageUrl(item.id)}
        className={`
          flex items-center gap-3 px-6 py-3 transition-colors
          ${isActive
            ? 'bg-[#15B46A] text-white font-semibold border-r-4 border-[#0F9456]'
            : 'text-gray-700 hover:bg-gray-100'
          }
        `}
      >
        <Icon className="w-5 h-5" />
        <span className="font-medium">{item.label}</span>
      </Link>
    );
  };

  return (
    <I18nProvider>
      <div className="flex h-screen bg-gray-50 overflow-hidden">
        {/* Sidebar - Desktop */}
        <AnimatePresence>
          {sidebarOpen && (
            <motion.aside
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{ type: "tween", duration: 0.2 }}
              className="hidden lg:flex w-64 bg-white shadow-xl flex-col border-r border-gray-200"
            >
              {/* Logo */}
              <div className="p-6 border-b border-gray-200">
                <Link to={createPageUrl("Home")} className="flex items-center gap-3">
                  <img
                    src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68f7eae9d9887c2ac98e6d49/870b77da8_LogoAppjolt26.png"
                    alt="JoltCab"
                    className="h-10 w-10 rounded-lg"
                  />
                  <div>
                    <h1 className="text-lg font-bold text-gray-900">JoltCab</h1>
                    <p className="text-xs text-gray-500 capitalize">{user.role} Portal</p>
                  </div>
                </Link>
              </div>

              {/* Menu */}
              <nav className="flex-1 py-4 overflow-y-auto">
                {currentMenu.map(item => renderMenuItem(item))}
              </nav>

              {/* User Info */}
              <div className="p-4 border-t border-gray-200">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-gray-100 transition-colors">
                      <div className="w-10 h-10 bg-gradient-to-br from-[#15B46A] to-[#0F9456] rounded-full flex items-center justify-center text-white font-bold text-sm">
                        {user.full_name?.charAt(0).toUpperCase() || "U"}
                      </div>
                      <div className="flex-1 text-left">
                        <p className="text-sm font-semibold text-gray-900 truncate">{user.full_name}</p>
                        <p className="text-xs text-gray-500 truncate">{user.email}</p>
                      </div>
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuItem onClick={() => window.location.href = createPageUrl("Profile")}>
                      <User className="w-4 h-4 mr-2" />
                      My Profile
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => window.location.href = createPageUrl("NotificationSettings")}>
                      <Bell className="w-4 h-4 mr-2" />
                      Notification Settings
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleLogout} className="text-red-600">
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
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Top Navbar */}
          <header className="bg-white shadow-sm border-b border-gray-200 px-6 py-4 flex items-center justify-between">
            {/* Left Side */}
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="hidden lg:flex"
              >
                {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </Button>

              <Button
                variant="ghost"
                size="icon"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden"
              >
                <Menu className="w-6 h-6" />
              </Button>

              <h2 className="text-xl font-bold text-gray-900 hidden md:block">
                {currentPageName.replace(/([A-Z])/g, ' $1').trim()}
              </h2>
            </div>

            {/* Right Side */}
            <div className="flex items-center gap-4">
              {/* Notification Center */}
              <NotificationCenter />

              {/* Profile - Mobile */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="lg:hidden w-10 h-10 bg-gradient-to-br from-[#15B46A] to-[#0F9456] rounded-full flex items-center justify-center text-white font-bold">
                    {user.full_name?.charAt(0).toUpperCase() || "U"}
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => window.location.href = createPageUrl("Profile")}>
                    <User className="w-4 h-4 mr-2" />
                    Profile
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} className="text-red-600">
                    <LogOut className="w-4 h-4 mr-2" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </header>

          {/* Mobile Menu */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div
                initial={{ opacity: 0, x: -300 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -300 }}
                transition={{ duration: 0.2 }}
                className="lg:hidden fixed inset-0 z-50 bg-white overflow-y-auto"
              >
                <div className="p-6 border-b border-gray-200 flex items-center justify-between">
                  <Link to={createPageUrl("Home")} className="flex items-center gap-3">
                    <img
                      src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68f7eae9d9887c2ac98e6d49/870b77da8_LogoAppjolt26.png"
                      alt="JoltCab"
                      className="h-10 w-10 rounded-lg"
                    />
                    <div>
                      <h1 className="text-lg font-bold text-gray-900">JoltCab</h1>
                      <p className="text-xs text-gray-500 capitalize">{user.role}</p>
                    </div>
                  </Link>
                  <Button variant="ghost" size="icon" onClick={() => setMobileMenuOpen(false)}>
                    <X className="w-6 h-6" />
                  </Button>
                </div>

                <nav className="py-4">
                  {currentMenu.map(item => (
                    <div key={item.id} onClick={() => setMobileMenuOpen(false)}>
                      {renderMenuItem(item)}
                    </div>
                  ))}
                </nav>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Page Content */}
          <main className="flex-1 overflow-y-auto p-6 bg-gray-50">
            <motion.div
              key={currentPageName}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              {children}
            </motion.div>
          </main>
        </div>
      </div>
    </I18nProvider>
  );
}