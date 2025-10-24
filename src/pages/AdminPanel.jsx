
import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { createPageUrl } from "@/utils";
import { I18nProvider, useTranslation } from "@/components/i18n/useTranslation";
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
  LogOut,
  User,
  FileText,
  Palette,
  Mail,
  MessageCircle,
  BookOpen,
  TestTube
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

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

function AdminPanelContent() {
  const { t, language } = useTranslation();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentSection, setCurrentSection] = useState("dashboard");
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  useEffect(() => {
    loadUser();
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
      title: "DASHBOARD",
      items: [
        { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
        { id: "map", label: "Live Map", icon: Map },
      ],
    },
    {
      title: "USERS & PROVIDERS",
      items: [
        { id: "users", label: "Users", icon: Users },
        { id: "providers", label: "Drivers", icon: Car },
        { id: "dispatchers", label: "Dispatchers", icon: Radio },
        { id: "corporate", label: "Corporate", icon: Briefcase },
        { id: "hotels", label: "Hotels", icon: Hotel },
      ],
    },
    {
      title: "OPERATIONS",
      items: [
        { id: "trips", label: "Trips", icon: Car },
      ],
    },
    {
      title: "CONTENT",
      items: [
        { id: "content", label: "Blog & Events", icon: FileText },
        { id: "appearance", label: "Appearance", icon: Palette },
      ],
    },
    {
      title: "COMMUNICATIONS",
      items: [
        { id: "mass-notifications", label: "Mass Notifications", icon: Bell },
        { id: "email-settings", label: "Email Settings", icon: Mail },
        { id: "sms-settings", label: "SMS Settings", icon: MessageCircle },
      ],
    },
    {
      title: "CONFIGURATION",
      items: [
        { id: "service-types", label: "Service Types", icon: Car },
        { id: "countries", label: "Countries", icon: Globe },
        { id: "cities", label: "Cities", icon: MapPin },
        { id: "type-city", label: "Type-City Association", icon: List },
        { id: "promo-codes", label: "Promo Codes", icon: Tag },
        { id: "integrations", label: "Integrations", icon: Shield },
        { id: "settings", label: "Settings", icon: Settings },
      ],
    },
    {
      title: "HELP & DOCS",
      items: [
        { id: "documentation", label: "📚 Documentation", icon: BookOpen, highlight: true },
        { id: "testing", label: "Testing Suite", icon: TestTube },
      ],
    },
  ];

  const renderContent = () => {
    const contentMap = {
      dashboard: <AdminDashboard />,
      map: <MapView />,
      users: <UserManagement />,
      providers: <ServiceProviders />,
      trips: <TripManagement />,
      settings: <BasicSettings />,
      "service-types": <React.Suspense fallback={<div>Loading...</div>}><ServiceTypes /></React.Suspense>,
      countries: <React.Suspense fallback={<div>Loading...</div>}><CountryManagement /></React.Suspense>,
      cities: <React.Suspense fallback={<div>Loading...</div>}><CityManagement /></React.Suspense>,
      "type-city": <React.Suspense fallback={<div>Loading...</div>}><TypeCityAssociation /></React.Suspense>,
      "promo-codes": <React.Suspense fallback={<div>Loading...</div>}><PromoCodes /></React.Suspense>,
      integrations: <React.Suspense fallback={<div>Loading...</div>}><IntegrationSettings /></React.Suspense>,
      dispatchers: <React.Suspense fallback={<div>Loading...</div>}><DispatchersManagement /></React.Suspense>,
      corporate: <React.Suspense fallback={<div>Loading...</div>}><CorporateManagement /></React.Suspense>,
      hotels: <React.Suspense fallback={<div>Loading...</div>}><HotelsManagement /></React.Suspense>,
      content: <React.Suspense fallback={<div>Loading...</div>}><ContentManagement /></React.Suspense>,
      appearance: <React.Suspense fallback={<div>Loading...</div>}><AppearanceManager /></React.Suspense>,
      "mass-notifications": <React.Suspense fallback={<div>Loading...</div>}><MassNotifications /></React.Suspense>,
      "email-settings": <React.Suspense fallback={<div>Loading...</div>}><EmailSettings /></React.Suspense>,
      "sms-settings": <React.Suspense fallback={<div>Loading...</div>}><SMSSettings /></React.Suspense>,
      documentation: (
        <div className="p-6">
          <div className="bg-gradient-to-r from-[#15B46A] to-[#0F9456] text-white p-8 rounded-xl mb-6">
            <h1 className="text-3xl font-bold mb-2">📚 JoltCab Documentation</h1>
            <p className="text-white/90">Complete guides, deployment instructions, and technical documentation</p>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <a href={createPageUrl("Documentation")} target="_blank" className="bg-white p-6 rounded-lg border-2 border-gray-200 hover:border-[#15B46A] hover:shadow-lg transition-all">
              <BookOpen className="w-8 h-8 text-[#15B46A] mb-3" />
              <h3 className="font-bold text-lg mb-2">Full Documentation</h3>
              <p className="text-sm text-gray-600">Architecture, setup guides, API references</p>
            </a>
            <a href={createPageUrl("DeploymentGuide")} target="_blank" className="bg-white p-6 rounded-lg border-2 border-gray-200 hover:border-[#15B46A] hover:shadow-lg transition-all">
              <FileText className="w-8 h-8 text-blue-600 mb-3" />
              <h3 className="font-bold text-lg mb-2">Deployment Guide</h3>
              <p className="text-sm text-gray-600">Step-by-step production deployment</p>
            </a>
            <a href={createPageUrl("TestingSuite")} target="_blank" className="bg-white p-6 rounded-lg border-2 border-gray-200 hover:border-[#15B46A] hover:shadow-lg transition-all">
              <TestTube className="w-8 h-8 text-purple-600 mb-3" />
              <h3 className="font-bold text-lg mb-2">Testing Suite</h3>
              <p className="text-sm text-gray-600">Automated tests and QA tools</p>
            </a>
            <a href={createPageUrl("QuickSetup")} target="_blank" className="bg-white p-6 rounded-lg border-2 border-gray-200 hover:border-[#15B46A] hover:shadow-lg transition-all">
              <Settings className="w-8 h-8 text-orange-600 mb-3" />
              <h3 className="font-bold text-lg mb-2">Quick Setup</h3>
              <p className="text-sm text-gray-600">Get started in 5 minutes</p>
            </a>
          </div>
        </div>
      ),
      testing: (
        <div className="p-6">
          <iframe src={createPageUrl("TestingSuite")} className="w-full h-screen rounded-lg border" />
        </div>
      ),
    };

    return contentMap[currentSection] || contentMap.dashboard;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[#15B46A] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading Admin Panel...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-50" dir={language === 'ar' ? 'rtl' : 'ltr'}>
      {/* SIDEBAR MODERNO - FONDO NEGRO, BOTONES VERDES */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.aside
            initial={{ x: language === 'ar' ? 300 : -300 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ x: language === 'ar' ? 300 : -300 }}
            className="w-72 bg-gradient-to-b from-gray-900 via-gray-900 to-gray-800 shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Logo Section */}
            <div className="p-6 border-b border-white/10">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-[#15B46A] to-[#0F9456] rounded-xl flex items-center justify-center shadow-lg">
                  <span className="text-2xl font-bold text-white">J</span>
                </div>
                <div>
                  <h1 className="text-xl font-bold text-white">JoltCab</h1>
                  <p className="text-xs text-gray-400">Admin Panel</p>
                </div>
              </div>
            </div>

            {/* Language Selector */}
            <div className="px-4 py-3 border-b border-white/10">
              <LanguageSelector />
            </div>

            {/* Menu Navigation - Acordeón Fijo */}
            <nav className="flex-1 overflow-y-auto p-3 space-y-3 scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-transparent">
              {menuSections.map((section) => (
                <div key={section.title} className="bg-white/5 rounded-xl p-3 backdrop-blur-sm border border-white/10">
                  {/* Section Title */}
                  <h3 className="text-xs font-bold text-[#15B46A] uppercase tracking-wider mb-3 px-2 flex items-center gap-2">
                    <div className="w-1 h-4 bg-[#15B46A] rounded-full"></div>
                    {section.title}
                  </h3>

                  {/* Section Items */}
                  <div className="space-y-1">
                    {section.items.map((item) => {
                      const Icon = item.icon;
                      const isActive = currentSection === item.id;
                      return (
                        <button
                          key={item.id}
                          onClick={() => setCurrentSection(item.id)}
                          className={`
                            w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all text-sm font-medium
                            ${isActive
                              ? 'bg-gradient-to-r from-[#15B46A] to-[#0F9456] text-white shadow-lg shadow-green-500/30'
                              : item.highlight
                                ? 'bg-blue-500/20 text-blue-300 hover:bg-blue-500/30'
                                : 'text-gray-300 hover:bg-white/10 hover:text-white'
                            }
                          `}
                        >
                          <Icon className={`w-4 h-4 flex-shrink-0 ${isActive ? 'animate-pulse' : ''}`} />
                          <span className="truncate">{item.label}</span>
                          {isActive && (
                            <div className="ml-auto w-2 h-2 bg-white rounded-full"></div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </nav>

            {/* User Info */}
            <div className="p-4 border-t border-white/10 bg-black/20">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-white/10 transition-colors group">
                    <div className="w-10 h-10 bg-gradient-to-br from-[#15B46A] to-[#0F9456] rounded-full flex items-center justify-center text-white font-bold shadow-md ring-2 ring-white/20 group-hover:ring-[#15B46A]">
                      {user.full_name?.charAt(0).toUpperCase() || "A"}
                    </div>
                    <div className="flex-1 text-left">
                      <p className="text-sm font-semibold text-white truncate">{user.full_name}</p>
                      <p className="text-xs text-gray-400 truncate">{user.email}</p>
                    </div>
                    <ChevronDown className="w-4 h-4 text-gray-400 group-hover:text-[#15B46A] transition-colors" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 bg-gray-900 border-gray-700 text-white">
                  <DropdownMenuItem 
                    onClick={() => window.location.href = createPageUrl("Profile")}
                    className="hover:bg-white/10 focus:bg-white/10"
                  >
                    <User className="w-4 h-4 mr-2" />
                    Profile
                  </DropdownMenuItem>
                  <DropdownMenuSeparator className="bg-gray-700" />
                  <DropdownMenuItem 
                    onClick={handleLogout} 
                    className="text-red-400 hover:bg-red-500/10 focus:bg-red-500/10"
                  >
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
        {/* Top Bar - NEGRO */}
        <header className="bg-gray-900 shadow-lg border-b border-gray-800 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="text-white hover:bg-white/10"
            >
              {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>
            <h2 className="text-xl font-bold text-white">
              {menuSections.flatMap(s => s.items).find(i => i.id === currentSection)?.label || "Dashboard"}
            </h2>
          </div>
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              className="text-white hover:bg-white/10 relative"
            >
              <Bell className="w-5 h-5" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-[#15B46A] rounded-full animate-pulse"></span>
            </Button>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto bg-gray-50">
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

// Wrap with I18nProvider
export default function AdminPanel() {
  return (
    <I18nProvider>
      <AdminPanelContent />
    </I18nProvider>
  );
}
