import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import {
  LayoutDashboard,
  Map,
  Car,
  Users,
  Radio,
  Briefcase,
  Hotel,
  Handshake,
  Settings,
  FileText,
  DollarSign,
  BarChart3,
  Bell,
  Globe,
  MapPin,
  List,
  Mail,
  MessageSquare,
  Shield,
  FileCheck,
  Tag,
  Percent,
  Menu,
  X,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

// Import all admin components
import AdminDashboard from "../components/admin/AdminDashboard";
import MapView from "../components/admin/MapView";
import ServiceProviders from "../components/admin/ServiceProviders";
import UsersManagement from "../components/admin/UsersManagement";
import DispatchersManagement from "../components/admin/DispatchersManagement";
import CorporateManagement from "../components/admin/CorporateManagement";
import HotelsManagement from "../components/admin/HotelsManagement";
import PartnersManagement from "../components/admin/PartnersManagement";
import ServiceTypes from "../components/admin/ServiceTypes";
import CountryManagement from "../components/admin/CountryManagement";
import CityManagement from "../components/admin/CityManagement";
import TypeCityAssociation from "../components/admin/TypeCityAssociation";
import TripManagement from "../components/admin/TripManagement";
import PaymentReports from "../components/admin/PaymentReports";
import BasicSettings from "../components/admin/BasicSettings";
import InstallationSettings from "../components/admin/InstallationSettings";
import PromoCodes from "../components/admin/PromoCodes";
import DocumentsManagement from "../components/admin/DocumentsManagement";
import MailTemplates from "../components/admin/MailTemplates";
import SMSTemplates from "../components/admin/SMSTemplates";
import AdminSettings from "../components/admin/AdminSettings";
import TermsPrivacy from "../components/admin/TermsPrivacy";
import MassNotification from "../components/admin/MassNotification";

export default function AdminPanel() {
  const [user, setUser] = useState(null);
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
      }
      setUser(userData);
    } catch (error) {
      console.error("Error loading user");
    }
  };

  const menuSections = [
    {
      title: "Overview",
      items: [
        { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
        { id: "map", label: "Map View", icon: Map },
      ],
    },
    {
      title: "Service Management",
      items: [
        { id: "providers", label: "Service Providers", icon: Car },
        { id: "users", label: "Users", icon: Users },
        { id: "dispatchers", label: "Dispatchers", icon: Radio },
        { id: "corporate", label: "Corporate", icon: Briefcase },
        { id: "hotels", label: "Hotels", icon: Hotel },
        { id: "partners", label: "Partners", icon: Handshake },
      ],
    },
    {
      title: "Service Configuration",
      items: [
        { id: "service-types", label: "Service Types", icon: List },
        { id: "countries", label: "Countries", icon: Globe },
        { id: "cities", label: "Cities", icon: MapPin },
        { id: "type-city", label: "Type & City Association", icon: List },
      ],
    },
    {
      title: "Operations",
      items: [
        { id: "trips", label: "Trip Management", icon: Car },
        { id: "payments", label: "Payment & Reports", icon: DollarSign },
      ],
    },
    {
      title: "Configuration",
      items: [
        { id: "basic-settings", label: "Basic Settings", icon: Settings },
        { id: "installation", label: "Installation Settings", icon: Settings },
        { id: "promo-codes", label: "Promo Codes", icon: Tag },
        { id: "documents", label: "Documents", icon: FileCheck },
        { id: "mail-templates", label: "Mail Templates", icon: Mail },
        { id: "sms-templates", label: "SMS Templates", icon: MessageSquare },
        { id: "admin-settings", label: "Admin Settings", icon: Shield },
        { id: "terms-privacy", label: "Terms & Privacy", icon: FileText },
      ],
    },
    {
      title: "Communication",
      items: [
        { id: "notifications", label: "Mass Notifications", icon: Bell },
      ],
    },
  ];

  const renderContent = () => {
    switch (currentSection) {
      case "dashboard":
        return <AdminDashboard />;
      case "map":
        return <MapView />;
      case "providers":
        return <ServiceProviders />;
      case "users":
        return <UsersManagement />;
      case "dispatchers":
        return <DispatchersManagement />;
      case "corporate":
        return <CorporateManagement />;
      case "hotels":
        return <HotelsManagement />;
      case "partners":
        return <PartnersManagement />;
      case "service-types":
        return <ServiceTypes />;
      case "countries":
        return <CountryManagement />;
      case "cities":
        return <CityManagement />;
      case "type-city":
        return <TypeCityAssociation />;
      case "trips":
        return <TripManagement />;
      case "payments":
        return <PaymentReports />;
      case "basic-settings":
        return <BasicSettings />;
      case "installation":
        return <InstallationSettings />;
      case "promo-codes":
        return <PromoCodes />;
      case "documents":
        return <DocumentsManagement />;
      case "mail-templates":
        return <MailTemplates />;
      case "sms-templates":
        return <SMSTemplates />;
      case "admin-settings":
        return <AdminSettings />;
      case "terms-privacy":
        return <TermsPrivacy />;
      case "notifications":
        return <MassNotification />;
      default:
        return <AdminDashboard />;
    }
  };

  if (!user) {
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
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.aside
            initial={{ x: -300 }}
            animate={{ x: 0 }}
            exit={{ x: -300 }}
            className="w-72 bg-white shadow-xl overflow-y-auto"
          >
            {/* Logo & Header */}
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center gap-3 mb-2">
                <img
                  src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68f7eae9d9887c2ac98e6d49/870b77da8_LogoAppjolt26.png"
                  alt="JoltCab"
                  className="h-10 w-10 rounded-xl"
                />
                <div>
                  <h1 className="text-xl font-bold text-gray-900">JoltCab</h1>
                  <p className="text-xs text-gray-500">Admin Panel</p>
                </div>
              </div>
              <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                <p className="text-sm font-semibold text-gray-900">{user.full_name}</p>
                <p className="text-xs text-gray-500">{user.email}</p>
              </div>
            </div>

            {/* Menu Sections */}
            <nav className="p-4 space-y-6">
              {menuSections.map((section, idx) => (
                <div key={idx}>
                  <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 px-3">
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
                            w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all
                            ${isActive
                              ? 'bg-[#15B46A] text-white shadow-lg shadow-green-500/30'
                              : 'text-gray-700 hover:bg-gray-100'
                            }
                          `}
                        >
                          <Icon className="w-5 h-5" />
                          <span className="text-sm font-medium">{item.label}</span>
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
        {/* Top Bar */}
        <header className="bg-white shadow-sm border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className="lg:hidden"
              >
                {isSidebarOpen ? <X /> : <Menu />}
              </Button>
              <div>
                <h2 className="text-2xl font-bold text-gray-900">
                  {menuSections
                    .flatMap(s => s.items)
                    .find(i => i.id === currentSection)?.label || "Dashboard"}
                </h2>
                <p className="text-sm text-gray-500">Manage your JoltCab platform</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" className="relative">
                <Bell className="w-5 h-5" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
              </Button>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <main className="flex-1 overflow-y-auto p-6">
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