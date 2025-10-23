import React, { useState } from "react";
import { 
  LayoutDashboard, Users, Car, Shield, Radio, 
  Briefcase, Hotel, Settings, DollarSign, 
  FileText, Map, TrendingUp, Bell, MessageSquare
} from "lucide-react";

// Import all admin components
import AdminDashboard from "./AdminDashboard";
import MapView from "./MapView";
import ServiceProviders from "./ServiceProviders";
import UserManagement from "./UserManagement";
import DocumentReviewPanel from "./DocumentReviewPanel";
import DispatchersManagement from "./DispatchersManagement";
import CorporateManagement from "./CorporateManagement";
import HotelsManagement from "./HotelsManagement";
import BasicSettings from "./BasicSettings";
import ServiceTypes from "./ServiceTypes";
import CountryManagement from "./CountryManagement";
import CityManagement from "./CityManagement";
import PromoCodes from "./PromoCodes";
import PaymentReports from "./PaymentReports";
import ContentManagement from "./ContentManagement";
import AppearanceManager from "./AppearanceManager";

const LoadingFallback = () => (
  <div className="flex items-center justify-center h-96">
    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
  </div>
);

const ComingSoon = () => (
  <div className="flex items-center justify-center h-96">
    <div className="text-center">
      <h3 className="text-2xl font-bold text-gray-900 mb-2">Coming Soon</h3>
      <p className="text-gray-600">This feature is under development</p>
    </div>
  </div>
);

const ErrorDisplay = ({ error }) => (
  <div className="bg-red-50 border border-red-200 rounded-lg p-6">
    <h3 className="text-lg font-semibold text-red-800 mb-2">Error Loading Content</h3>
    <p className="text-red-600">{error?.message || 'Unknown error occurred'}</p>
  </div>
);

export default function AdminPanel() {
  const [currentSection, setCurrentSection] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const menuSections = [
    {
      title: "DASHBOARD",
      items: [
        { id: "dashboard", label: "Overview", icon: LayoutDashboard },
        { id: "map", label: "Live Map", icon: Map },
      ],
    },
    {
      title: "USERS & PROVIDERS",
      items: [
        { id: "users", label: "Users", icon: Users },
        { id: "providers", label: "Drivers", icon: Car },
        { id: "driver-verification", label: "Driver Verification", icon: Shield },
        { id: "dispatchers", label: "Dispatchers", icon: Radio },
        { id: "corporate", label: "Corporate", icon: Briefcase },
        { id: "hotels", label: "Hotels", icon: Hotel },
      ],
    },
    {
      title: "CONFIGURATION",
      items: [
        { id: "settings", label: "Basic Settings", icon: Settings },
        { id: "service-types", label: "Service Types", icon: Car },
        { id: "countries", label: "Countries", icon: Map },
        { id: "cities", label: "Cities", icon: Map },
        { id: "promo-codes", label: "Promo Codes", icon: DollarSign },
      ],
    },
    {
      title: "FINANCIAL",
      items: [
        { id: "payments", label: "Payment Reports", icon: DollarSign },
        { id: "analytics", label: "Analytics", icon: TrendingUp },
      ],
    },
    {
      title: "CONTENT",
      items: [
        { id: "content", label: "Content Management", icon: FileText },
        { id: "appearance", label: "Appearance", icon: Settings },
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
        case "driver-verification":
          return <DocumentReviewPanel />;
        case "dispatchers":
          return <React.Suspense fallback={<LoadingFallback />}><DispatchersManagement /></React.Suspense>;
        case "corporate":
          return <React.Suspense fallback={<LoadingFallback />}><CorporateManagement /></React.Suspense>;
        case "hotels":
          return <React.Suspense fallback={<LoadingFallback />}><HotelsManagement /></React.Suspense>;
        case "settings":
          return <BasicSettings />;
        case "service-types":
          return <ServiceTypes />;
        case "countries":
          return <CountryManagement />;
        case "cities":
          return <CityManagement />;
        case "promo-codes":
          return <PromoCodes />;
        case "payments":
          return <PaymentReports />;
        case "content":
          return <ContentManagement />;
        case "appearance":
          return <AppearanceManager />;
        default:
          return <ComingSoon />;
      }
    } catch (error) {
      console.error("Error rendering content:", error);
      return <ErrorDisplay error={error} />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <div className={`${sidebarOpen ? 'w-64' : 'w-20'} bg-white border-r border-gray-200 transition-all duration-300`}>
        <div className="p-4 border-b border-gray-200">
          <h1 className={`font-bold text-xl ${!sidebarOpen && 'hidden'}`}>Admin Panel</h1>
          <button 
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="mt-2 text-gray-600 hover:text-gray-900"
          >
            {sidebarOpen ? '←' : '→'}
          </button>
        </div>

        <div className="overflow-y-auto h-[calc(100vh-80px)]">
          {menuSections.map((section, idx) => (
            <div key={idx} className="py-4">
              {sidebarOpen && (
                <h3 className="px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                  {section.title}
                </h3>
              )}
              {section.items.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => setCurrentSection(item.id)}
                    className={`w-full flex items-center gap-3 px-4 py-2 text-sm transition-colors ${
                      currentSection === item.id
                        ? 'bg-indigo-50 text-indigo-600 border-r-2 border-indigo-600'
                        : 'text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    {sidebarOpen && <span>{item.label}</span>}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-8">
          {renderContent()}
        </div>
      </div>
    </div>
  );
}