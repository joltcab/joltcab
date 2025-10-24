import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { createPageUrl } from "@/utils";
import { useTranslation } from "@/components/i18n/useTranslation";
import LanguageSelector from "@/components/i18n/LanguageSelector";
import {
  LayoutDashboard,
  Map,
  Car,
  Users,
  Radio,
  Briefcase,
  Hotel,
  Settings,
  Bell,
  Globe,
  MapPin,
  List,
  Shield,
  Tag,
  Menu,
  X,
  ChevronDown,
  Moon,
  Sun,
  LogOut,
  User,
  Search,
  FileText,
  Palette,
  Mail,
  MessageCircle,
  BookOpen,
  TestTube,
  Sparkles
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";

// Import components
import AdminDashboard from "../components/admin/AdminDashboard";
import MapView from "../components/admin/MapView";
import ServiceProviders from "../components/admin/ServiceProviders";
import UserManagement from "../components/admin/UserManagement";
import TripManagement from "../components/admin/TripManagement";
import BasicSettings from "../components/admin/BasicSettings";

// Lazy load components
const ServiceTypes = React.lazy(() => import("../components/admin/ServiceTypes"));
const CountryManagement = React.lazy(() => import("../components/admin/CountryManagement"));
const CityManagement = React.lazy(() => import("../components/admin/CityManagement"));
const TypeCityAssociation = React.lazy(() => import("../components/admin/TypeCityAssociation"));
const PromoCodes = React.lazy(() => import("../components/admin/PromoCodes"));
const IntegrationSettings = React.lazy(() => import("../components/admin/IntegrationSettings"));
const DispatchersManagement = React.lazy(() => import("../components/admin/DispatchersManagement"));
const CorporateManagement = React.lazy(() => import("../components/admin/CorporateManagement"));
const HotelsManagement = React.lazy(() => import("../components/admin/HotelsManagement"));
const ContentManagement = React.lazy(() => import("../components/admin/ContentManagement"));
const AppearanceManager = React.lazy(() => import("../components/admin/AppearanceManager"));
const MassNotifications = React.lazy(() => import("../components/admin/MassNotifications"));
const EmailSettings = React.lazy(() => import("../components/admin/EmailSettings"));
const SMSSettings = React.lazy(() => import("../components/admin/SMSSettings"));

export default function AdminPanel() {
  const { t, language, changeLanguage } = useTranslation();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentSection, setCurrentSection] = useState("dashboard");
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [notifications, setNotifications] = useState(3);
  const [showUpdateBanner, setShowUpdateBanner] = useState(true);

  useEffect(() => {
    loadUser();
    console.log("🚀 AdminPanel v2.0 Loaded with i18n");
    console.log("Current language:", language);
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
      console.error("Error loading user", error);
      window.location.href = '/';
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    base44.auth.logout();
  };

  const menuSections = [
    {
      title: "🎯 DASHBOARD",
      items: [
        { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
        { id: "map", label: "Live Map 🗺️", icon: Map },
      ],
    },
    {
      title: "👥 USERS & PROVIDERS",
      items: [
        { id: "users", label: "Users", icon: Users },
        { id: "providers", label: "Drivers", icon: Car },
        { id: "dispatchers", label: "Dispatchers", icon: Radio },
        { id: "corporate", label: "Corporate", icon: Briefcase },
        { id: "hotels", label: "Hotels", icon: Hotel },
      ],
    },
    {
      title: "🚗 OPERATIONS",
      items: [
        { id: "trips", label: "Trips", icon: Car },
      ],
    },
    {
      title: "📝 CONTENT",
      items: [
        { id: "content", label: "Blog & Events", icon: FileText },
        { id: "appearance", label: "Appearance", icon: Palette },
      ],
    },
    {
      title: "📢 COMMUNICATIONS",
      items: [
        { id: "mass-notifications", label: "Mass Notifications", icon: Bell },
        { id: "email-settings", label: "Email Settings", icon: Mail },
        { id: "sms-settings", label: "SMS Settings", icon: MessageCircle },
      ],
    },
    {
      title: "⚙️ SERVICE CONFIG",
      items: [
        { id: "service-types", label: "Service Types", icon: List },
        { id: "countries", label: "Countries", icon: Globe },
        { id: "cities", label: "Cities", icon: MapPin },
        { id: "type-city", label: "Type & City Config", icon: Settings },
        { id: "promo-codes", label: "Promo Codes", icon: Tag },
      ],
    },
    {
      title: "🔧 SETTINGS",
      items: [
        { id: "basic-settings", label: "Basic Settings", icon: Settings },
        { id: "integration-settings", label: "Integrations", icon: Shield },
      ],
    },
    {
      title: "📚 DOCUMENTATION & TESTING",
      items: [
        { id: "documentation", label: "📚 Documentation", icon: BookOpen },
        { id: "testing", label: "🧪 Testing Suite", icon: TestTube },
      ],
    },
  ];

  const renderContent = () => {
    try {
      switch (currentSection) {
        case "dashboard":
          return <AdminDashboard />;
        case "map":
          return <MapView />;
        case "providers":
          return <ServiceProviders />;
        case "users":
          return <UserManagement />;
        case "dispatchers":
          return <React.Suspense fallback={<LoadingFallback />}><DispatchersManagement /></React.Suspense>;
        case "corporate":
          return <React.Suspense fallback={<LoadingFallback />}><CorporateManagement /></React.Suspense>;
        case "hotels":
          return <React.Suspense fallback={<LoadingFallback />}><HotelsManagement /></React.Suspense>;
        case "trips":
          return <TripManagement />;
        case "content":
          return <React.Suspense fallback={<LoadingFallback />}><ContentManagement /></React.Suspense>;
        case "appearance":
          return <React.Suspense fallback={<LoadingFallback />}><AppearanceManager /></React.Suspense>;
        case "mass-notifications":
          return <React.Suspense fallback={<LoadingFallback />}><MassNotifications /></React.Suspense>;
        case "email-settings":
          return <React.Suspense fallback={<LoadingFallback />}><EmailSettings /></React.Suspense>;
        case "sms-settings":
          return <React.Suspense fallback={<LoadingFallback />}><SMSSettings /></React.Suspense>;
        case "basic-settings":
          return <BasicSettings />;
        case "service-types":
          return <React.Suspense fallback={<LoadingFallback />}><ServiceTypes /></React.Suspense>;
        case "countries":
          return <React.Suspense fallback={<LoadingFallback />}><CountryManagement /></React.Suspense>;
        case "cities":
          return <React.Suspense fallback={<LoadingFallback />}><CityManagement /></React.Suspense>;
        case "type-city":
          return <React.Suspense fallback={<LoadingFallback />}><TypeCityAssociation /></React.Suspense>;
        case "promo-codes":
          return <React.Suspense fallback={<LoadingFallback />}><PromoCodes /></React.Suspense>;
        case "integration-settings":
          return <React.Suspense fallback={<LoadingFallback />}><IntegrationSettings /></React.Suspense>;
        case "documentation":
          window.location.href = createPageUrl("Documentation");
          return <LoadingFallback />;
        case "testing":
          window.location.href = createPageUrl("TestingSuite");
          return <LoadingFallback />;
        default:
          return <ComingSoon />;
      }
    } catch (error) {
      console.error("Error rendering content:", error);
      return <ErrorDisplay error={error} />;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-[#15B46A] to-[#0F9456]">
        <div className="text-center">
          <div className="w-20 h-20 border-4 border-white border-t-transparent rounded-full animate-spin mx-auto mb-6"></div>
          <p className="text-white text-xl font-semibold">Loading Admin Panel v2.0...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card>
          <CardContent className="p-8">
            <p className="text-gray-600">No autorizado</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className={`flex h-screen ${darkMode ? 'dark bg-gray-900' : 'bg-gray-50'}`}>
      {/* Sidebar */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.aside
            initial={{ x: -300 }}
            animate={{ x: 0 }}
            exit={{ x: -300 }}
            transition={{ type: "tween", duration: 0.2 }}
            className="w-72 bg-gradient-to-b from-[#15B46A] via-[#12A461] to-[#0F9456] shadow-2xl overflow-y-auto flex-shrink-0"
          >
            {/* Logo - ACTUALIZADO */}
            <div className="p-6 border-b border-white/20 bg-white/10 backdrop-blur-sm">
              <div className="flex items-center gap-3">
                <img
                  src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68f7eae9d9887c2ac98e6d49/870b77da3_LogoAppjolt26.png"
                  alt="JoltCab"
                  className="h-14 w-14 rounded-xl bg-white p-1.5 shadow-xl"
                />
                <div>
                  <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                    JoltCab
                    <Sparkles className="w-5 h-5 text-yellow-300 animate-pulse" />
                  </h1>
                  <p className="text-xs text-yellow-200 font-bold tracking-wide">
                    ADMIN PANEL v2.0 🚀
                  </p>
                </div>
              </div>
            </div>

            {/* Menu */}
            <nav className="p-4 space-y-6">
              {menuSections.map((section, idx) => (
                <div key={idx}>
                  <h3 className="text-xs font-bold text-yellow-200 uppercase tracking-wider mb-3 px-3">
                    {section.title}
                  </h3>
                  <div className="space-y-1">
                    {section.items.map((item) => {
                      const Icon = item.icon;
                      const isActive = currentSection === item.id;
                      return (
                        <button
                          key={item.id}
                          onClick={() => setCurrentSection(item.id)}
                          className={`
                            w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200
                            ${isActive
                              ? 'bg-white text-[#15B46A] shadow-lg font-semibold transform scale-105'
                              : 'text-white/90 hover:bg-white/10 hover:text-white hover:scale-102'
                            }
                          `}
                        >
                          <Icon className="w-5 h-5" />
                          <span className="text-sm">{item.label}</span>
                          {item.id === 'documentation' && (
                            <Badge className="ml-auto bg-yellow-400 text-gray-900 text-xs">NEW</Badge>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </nav>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Navbar */}
        <header className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white'} shadow-md border-b px-6 py-4 transition-colors flex-shrink-0`}>
          <div className="flex items-center justify-between">
            {/* Left Side */}
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className={darkMode ? 'text-white hover:bg-gray-700' : ''}
              >
                {isSidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </Button>

              <div className="relative hidden md:block">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <Input
                  placeholder="Search..."
                  className={`pl-10 w-64 ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : ''}`}
                />
              </div>

              {/* VERSION BADGE - NUEVO */}
              <Badge className="bg-gradient-to-r from-[#15B46A] to-[#0F9456] text-white font-semibold">
                v2.0 🎉
              </Badge>
            </div>

            {/* Right Side */}
            <div className="flex items-center gap-4">
              {/* Language Selector - NUEVO */}
              <div className="hidden md:block">
                <LanguageSelector />
              </div>

              {/* Theme Toggle */}
              <div className="flex items-center gap-2">
                <Sun className={`w-4 h-4 ${darkMode ? 'text-gray-400' : 'text-yellow-500'}`} />
                <Switch
                  checked={darkMode}
                  onCheckedChange={setDarkMode}
                  className="data-[state=checked]:bg-gray-600"
                />
                <Moon className={`w-4 h-4 ${darkMode ? 'text-blue-400' : 'text-gray-400'}`} />
              </div>

              {/* Notifications */}
              <Button
                variant="ghost"
                size="icon"
                className={`relative ${darkMode ? 'text-white hover:bg-gray-700' : ''}`}
              >
                <Bell className="w-5 h-5" />
                {notifications > 0 && (
                  <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 bg-red-500 text-white text-xs animate-pulse">
                    {notifications}
                  </Badge>
                )}
              </Button>

              {/* Profile Dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className={`flex items-center gap-3 px-3 py-2 rounded-lg ${darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'} transition-colors`}>
                    <div className="w-10 h-10 bg-gradient-to-br from-[#15B46A] to-[#0F9456] rounded-full flex items-center justify-center text-white font-bold text-sm">
                      {user.full_name?.charAt(0).toUpperCase() || "A"}
                    </div>
                    <div className="hidden md:block text-left">
                      <p className={`text-sm font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                        {user.full_name}
                      </p>
                      <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                        Administrator
                      </p>
                    </div>
                    <ChevronDown className={`w-4 h-4 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`} />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <div className="px-2 py-3">
                    <p className="text-sm font-semibold text-gray-900">{user.full_name}</p>
                    <p className="text-xs text-gray-500">{user.email}</p>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem>
                    <User className="w-4 h-4 mr-2" />
                    Profile
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <Settings className="w-4 h-4 mr-2" />
                    Settings
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} className="text-red-600">
                    <LogOut className="w-4 h-4 mr-2" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </header>

        {/* UPDATE BANNER - NUEVO */}
        {showUpdateBanner && (
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
          >
            <Alert className="m-6 mb-0 bg-gradient-to-r from-blue-50 to-green-50 border-blue-200">
              <Sparkles className="w-5 h-5 text-blue-600" />
              <AlertDescription className="flex items-center justify-between">
                <div>
                  <p className="font-bold text-blue-900">🎉 Welcome to Admin Panel v2.0!</p>
                  <p className="text-sm text-blue-800">
                    New features: Multi-language support, Documentation hub, Testing suite, and more!
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowUpdateBanner(false)}
                  className="text-blue-600 hover:text-blue-800"
                >
                  ✕
                </Button>
              </AlertDescription>
            </Alert>
          </motion.div>
        )}

        {/* Content Area */}
        <main className={`flex-1 overflow-y-auto p-6 ${darkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
          <motion.div
            key={currentSection}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            {renderContent()}
          </motion.div>
        </main>
      </div>
    </div>
  );
}

// Loading Fallback Component
function LoadingFallback() {
  return (
    <div className="flex items-center justify-center p-12">
      <div className="w-8 h-8 border-4 border-[#15B46A] border-t-transparent rounded-full animate-spin"></div>
    </div>
  );
}

// Coming Soon Component
function ComingSoon() {
  return (
    <Card className="border-0 shadow-lg">
      <CardContent className="p-16 text-center">
        <div className="w-24 h-24 bg-gradient-to-br from-[#15B46A]/20 to-[#15B46A]/10 rounded-full mx-auto flex items-center justify-center mb-6">
          <Settings className="w-12 h-12 text-[#15B46A]" />
        </div>
        <h3 className="text-3xl font-bold text-gray-900 mb-3">Coming Soon</h3>
        <p className="text-gray-600 text-lg">
          This feature is under development and will be available soon.
        </p>
      </CardContent>
    </Card>
  );
}

// Error Display Component
function ErrorDisplay({ error }) {
  return (
    <Card className="border-red-200 shadow-lg">
      <CardContent className="p-8">
        <h3 className="text-xl font-bold text-red-600 mb-2">Error</h3>
        <p className="text-gray-600">{error.message}</p>
      </CardContent>
    </Card>
  );
}