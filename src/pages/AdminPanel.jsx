
import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import {
  LayoutDashboard, Users, Car, Map, Settings, Briefcase, Hotel, Radio,
  FileText, Tag, Globe, MapPin, List, Shield, Bell, Mail, MessageCircle,
  Palette, BookOpen, TestTube, X, Menu, LogOut, User
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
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
import UserManagement from "../components/admin/UserManagement";
import ServiceProviders from "../components/admin/ServiceProviders";
import TripManagement from "../components/admin/TripManagement";
import ServiceTypes from "../components/admin/ServiceTypes";
import CountryManagement from "../components/admin/CountryManagement";
import CityManagement from "../components/admin/CityManagement";
import TypeCityAssociation from "../components/admin/TypeCityAssociation";
import PromoCodes from "../components/admin/PromoCodes";
import IntegrationSettings from "../components/admin/IntegrationSettings";
import BasicSettings from "../components/admin/BasicSettings";
import ContentManagement from "../components/admin/ContentManagement";
import AppearanceManager from "../components/admin/AppearanceManager";
import DispatchersManagement from "../components/admin/DispatchersManagement";
import CorporateManagement from "../components/admin/CorporateManagement";
import HotelsManagement from "../components/admin/HotelsManagement";
import MassNotifications from "../components/admin/MassNotifications";
import EmailSettings from "../components/admin/EmailSettings";
import SMSSettings from "../components/admin/SMSSettings";
import LanguageSelector from "../components/i18n/LanguageSelector";
import { useTranslation } from "../components/i18n/useTranslation";

export default function AdminPanelPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AdminPanelContent />
      </div>
    </div>
  );
}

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
    switch (currentSection) {
      case "dashboard":
        return <AdminDashboard />;
      case "map":
        return <MapView />;
      case "users":
        return <UserManagement />;
      case "providers":
        return <ServiceProviders />;
      case "dispatchers":
        return <DispatchersManagement />;
      case "corporate":
        return <CorporateManagement />;
      case "hotels":
        return <HotelsManagement />;
      case "trips":
        return <TripManagement />;
      case "content":
        return <ContentManagement />;
      case "appearance":
        return <AppearanceManager />;
      case "mass-notifications":
        return <MassNotifications />;
      case "email-settings":
        return <EmailSettings />;
      case "sms-settings":
        return <SMSSettings />;
      case "service-types":
        return <ServiceTypes />;
      case "countries":
        return <CountryManagement />;
      case "cities":
        return <CityManagement />;
      case "type-city":
        return <TypeCityAssociation />;
      case "promo-codes":
        return <PromoCodes />;
      case "integrations":
        return <IntegrationSettings />;
      case "settings":
        return <BasicSettings />;
      case "documentation":
        return (
          <div className="p-8">
            <h1 className="text-3xl font-bold mb-4">📚 Documentation</h1>
            <p className="text-gray-600">Documentation coming soon...</p>
          </div>
        );
      case "testing":
        return (
          <div className="p-8">
            <h1 className="text-3xl font-bold mb-4">🧪 Testing Suite</h1>
            <p className="text-gray-600">Testing tools coming soon...</p>
          </div>
        );
      default:
        return <AdminDashboard />;
    }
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
    <div className="flex h-screen bg-gray-50 overflow-hidden" dir={language === 'ar' ? 'rtl' : 'ltr'}>
      {/* SIDEBAR */}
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

            {/* Menu Navigation */}
            <nav className="flex-1 overflow-y-auto p-3 space-y-3 scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-transparent">
              {menuSections.map((section) => (
                <div key={section.title} className="bg-white/5 rounded-xl p-3 backdrop-blur-sm border border-white/10">
                  <h3 className="text-xs font-bold text-[#15B46A] uppercase tracking-wider mb-3 px-2 flex items-center gap-2">
                    <div className="w-1 h-4 bg-[#15B46A] rounded-full"></div>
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
                      {user?.full_name?.charAt(0).toUpperCase() || "A"}
                    </div>
                    <div className="flex-1 text-left">
                      <p className="text-sm font-semibold text-white">{user?.full_name}</p>
                      <p className="text-xs text-gray-400">{user?.email}</p>
                    </div>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuItem onClick={() => window.location.href = '/pages/Profile'}>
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
          </motion.aside>
        )}
      </AnimatePresence>

      {/* MAIN CONTENT */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="h-16 bg-gradient-to-r from-gray-900 to-gray-800 border-b border-white/10 flex items-center justify-between px-6 shadow-lg">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="text-white hover:bg-white/10"
            >
              {isSidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </Button>
            <h2 className="text-xl font-bold text-white">
              {menuSections.flatMap(s => s.items).find(i => i.id === currentSection)?.label || "Dashboard"}
            </h2>
          </div>

          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              className="text-white hover:bg-white/10"
              onClick={() => window.location.href = '/'}
            >
              View Site
            </Button>
          </div>
        </header>

        {/* Content Area */}
        <main className="flex-1 overflow-y-auto bg-gray-50">
          <motion.div
            key={currentSection}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="h-full"
          >
            {renderContent()}
          </motion.div>
        </main>
      </div>
    </div>
  );
}
