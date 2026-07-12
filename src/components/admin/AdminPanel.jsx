import React, { useState } from "react";
import {
  LayoutDashboard, Users, Car, Shield, Radio,
  Briefcase, Hotel, Settings, DollarSign,
  FileText, Map, TrendingUp, Bell, MessageSquare, Mail,
  MapPin, UserCog, Sliders, Globe, Building2, Link, Tag, Receipt, Building, Zap, Activity // Added new icons
} from "lucide-react";
import { motion, AnimatePresence } from 'framer-motion'; // Import framer-motion

// Placeholder components for the new UI elements, mimicking common patterns (e.g., Shadcn UI).
// In a real project, these would typically be imported from a UI library.
// The main Tabs, TabsList, TabsTrigger, TabsContent components are removed as the navigation structure changes.

// Minimal Card components
const Card = ({ children, className }) => <div className={`bg-card p-6 rounded-lg shadow-sm border border-border ${className || ''}`}>{children}</div>;
const CardHeader = ({ children, className }) => <div className={`mb-4 ${className || ''}`}>{children}</div>;
const CardTitle = ({ children, className }) => <h3 className={`text-xl font-semibold mb-2 text-foreground ${className || ''}`}>{children}</h3>;
const CardDescription = ({ children, className }) => <p className={`text-muted-foreground text-sm ${className || ''}`}>{children}</p>;
const CardContent = ({ children, className }) => <div className={`${className || ''}`}>{children}</div>;

// Minimal Alert components
const Alert = ({ children, className }) => <div className={`bg-yellow-50 border-l-4 border-yellow-400 p-4 text-yellow-800 rounded-md flex items-center space-x-2 ${className || ''}`}>{children}</div>;
const AlertDescription = ({ children, className }) => <p className={`text-sm ${className || ''}`}>{children}</p>;


// Import all admin components
import AdminDashboard from "./AdminDashboard";
import MapView from "./MapView"; // Not explicitly used in the new structure's main content area, but keep imported
import ServiceProviders from "./ServiceProviders";
import UserManagement from "./UserManagement";
import DocumentReviewPanel from "./DocumentReviewPanel";
import ProofOfAddressReview from "./ProofOfAddressReview";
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
import UserImpersonation from './UserImpersonation'; // New import

// Placeholder components for new tab contents as per the outline
const LoadingFallback = () => (
  <div className="flex items-center justify-center h-96">
    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
  </div>
);

const ComingSoon = ({ featureName = "This feature" }) => (
  <div className="flex items-center justify-center h-96">
    <div className="text-center">
      <h3 className="text-2xl font-bold text-foreground mb-2">{featureName} Coming Soon</h3>
      <p className="text-muted-foreground">Our team is working hard to bring this feature to you.</p>
    </div>
  </div>
);

const ErrorDisplay = ({ error }) => (
  <div className="bg-red-50 border border-red-200 rounded-lg p-6">
    <h3 className="text-lg font-semibold text-red-800 mb-2">Error Loading Content</h3>
    <p className="text-red-600 dark:text-red-400">{error?.message || 'Unknown error occurred'}</p>
  </div>
);

// Specific content components (some existing, some new placeholders)
const DriverVerification = () => <ComingSoon featureName="Driver Verification" />;
const TripManagement = () => <ComingSoon featureName="Trip Management" />;
const FinancialOverview = () => <ComingSoon featureName="Financial Overview" />;
const SystemHealth = () => <ComingSoon featureName="System Health Dashboard" />;
const TypeCityAssociation = () => <ComingSoon featureName="Type-City Association" />;
const EmailTemplates = () => <ComingSoon featureName="Email Templates" />;
const SMSTemplates = () => <ComingSoon featureName="SMS Templates" />;
const MassNotifications = () => <ComingSoon featureName="Mass Notifications" />;
const AdminManagement = () => <ComingSoon featureName="Admin Management" />;
const Integrations = () => <ComingSoon featureName="Integrations Settings" />;
const Performance = () => <ComingSoon featureName="Performance Monitoring" />;


// Re-using previous EmailSettings and SMSSettings structure.
const EmailSettings = () => (
  <Card>
    <CardHeader>
      <CardTitle>Email Settings</CardTitle>
      <CardDescription>Manage email templates and SMTP configurations.</CardDescription>
    </CardHeader>
    <CardContent>
      <ComingSoon featureName="Email Settings Configuration" />
    </CardContent>
  </Card>
);

const SMSSettings = () => (
  <Card>
    <CardHeader>
      <CardTitle>SMS Settings</CardTitle>
      <CardDescription>
        Configure SMS templates, Twilio integration, and verification messages.
      </CardDescription>
    </CardHeader>
    <CardContent>
      <ComingSoon featureName="SMS Settings Configuration" />
    </CardContent>
  </Card>
);

export default function AdminPanel() {
  const [activeTab, setActiveTab] = useState("dashboard");

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'users', label: 'Users', icon: Users },
    { id: 'drivers', label: 'Drivers', icon: Car },
    { id: 'trips', label: 'Trips', icon: MapPin },
    { id: 'finance', label: 'Finance', icon: DollarSign },
    { id: 'verification', label: 'Verification', icon: Shield },
    { id: 'user-access', label: 'User Access', icon: UserCog },
    { id: 'settings', label: 'System Health', icon: Settings }, // Renamed from 'Settings' to 'System Health' for clarity based on content
    { id: 'service-providers', label: 'Service Providers', icon: Briefcase },
    { id: 'basic-settings', label: 'Basic Settings', icon: Sliders },
    { id: 'countries', label: 'Countries', icon: Globe },
    { id: 'cities', label: 'Cities', icon: Building2 },
    { id: 'service-types', label: 'Service Types', icon: Car }, // Re-using Car icon, might need a more specific one
    { id: 'type-city', label: 'Type-City Assoc', icon: Link },
    { id: 'promo', label: 'Promo Codes', icon: Tag },
    { id: 'content', label: 'Content', icon: FileText },
    { id: 'appearance', label: 'Appearance', icon: Activity }, // Re-using Activity for Appearance, might need Palette
    { id: 'payments', label: 'Payment Reports', icon: Receipt },
    { id: 'dispatchers', label: 'Dispatchers', icon: Radio },
    { id: 'corporate', label: 'Corporate', icon: Building },
    { id: 'hotels', label: 'Hotels', icon: Hotel },
    { id: 'email-settings', label: 'Email Settings', icon: Mail },
    { id: 'sms-settings', label: 'SMS Settings', icon: MessageSquare },
    { id: 'email-templates', label: 'Email Templates', icon: FileText },
    { id: 'sms-templates', label: 'SMS Templates', icon: MessageSquare },
    { id: 'notifications', label: 'Mass Notifications', icon: Bell },
    { id: 'admins', label: 'Admin Management', icon: Shield },
    { id: 'integrations', label: 'Integrations', icon: Zap },
    { id: 'performance', label: 'Performance', icon: TrendingUp }, // Re-using TrendingUp for Performance, outline had Activity
  ];

  const fadeIn = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -20 },
    transition: { duration: 0.2 }
  };

  return (
    <div className="flex h-screen bg-muted/50">
      {/* Sidebar */}
      <div className="w-64 bg-gray-800 text-white flex flex-col p-4 shadow-lg overflow-y-auto">
        <div className="flex items-center mb-6 mt-2">
          <span className="text-2xl font-bold text-indigo-400">AdminPanel</span>
        </div>
        <nav className="flex-1 space-y-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center w-full p-3 rounded-lg text-left transition-colors duration-200
                ${activeTab === tab.id ? 'bg-indigo-600 text-white shadow-md' : 'text-gray-300 hover:bg-gray-700 hover:text-white'}
              `}
            >
              {tab.icon && React.createElement(tab.icon, { className: "w-5 h-5 mr-3" })}
              <span className="text-sm font-medium">{tab.label}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto bg-muted">
        <header className="bg-card shadow-sm p-4 border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h1 className="text-2xl font-semibold text-foreground capitalize">{activeTab.replace(/-/g, ' ')}</h1>
          </div>
        </header>
        <div className="p-8 max-w-7xl mx-auto">
          <AnimatePresence mode="wait">
            {activeTab === 'dashboard' && (
              <motion.div key="dashboard" {...fadeIn}>
                <AdminDashboard />
              </motion.div>
            )}

            {activeTab === 'users' && (
              <motion.div key="users" {...fadeIn}>
                <UserManagement />
              </motion.div>
            )}

            {activeTab === 'drivers' && (
              <motion.div key="drivers" {...fadeIn}>
                <DriverVerification />
              </motion.div>
            )}

            {activeTab === 'trips' && (
              <motion.div key="trips" {...fadeIn}>
                <TripManagement />
              </motion.div>
            )}

            {activeTab === 'finance' && (
              <motion.div key="finance" {...fadeIn}>
                <FinancialOverview />
              </motion.div>
            )}

            {activeTab === 'verification' && (
              <motion.div key="verification" {...fadeIn} className="space-y-6">
                <DocumentReviewPanel />
                <ProofOfAddressReview />
              </motion.div>
            )}

            {activeTab === 'user-access' && (
              <motion.div key="user-access" {...fadeIn}>
                <UserImpersonation />
              </motion.div>
            )}

            {activeTab === 'settings' && (
              <motion.div key="settings" {...fadeIn}>
                <SystemHealth />
              </motion.div>
            )}

            {activeTab === 'service-providers' && (
              <motion.div key="service-providers" {...fadeIn}>
                <ServiceProviders />
              </motion.div>
            )}

            {activeTab === 'basic-settings' && (
              <motion.div key="basic-settings" {...fadeIn}>
                <BasicSettings />
              </motion.div>
            )}

            {activeTab === 'countries' && (
              <motion.div key="countries" {...fadeIn}>
                <CountryManagement />
              </motion.div>
            )}

            {activeTab === 'cities' && (
              <motion.div key="cities" {...fadeIn}>
                <CityManagement />
              </motion.div>
            )}

            {activeTab === 'service-types' && (
              <motion.div key="service-types" {...fadeIn}>
                <ServiceTypes />
              </motion.div>
            )}

            {activeTab === 'type-city' && (
              <motion.div key="type-city" {...fadeIn}>
                <TypeCityAssociation />
              </motion.div>
            )}

            {activeTab === 'promo' && (
              <motion.div key="promo" {...fadeIn}>
                <PromoCodes />
              </motion.div>
            )}

            {activeTab === 'content' && (
              <motion.div key="content" {...fadeIn}>
                <ContentManagement />
              </motion.div>
            )}

            {activeTab === 'appearance' && (
              <motion.div key="appearance" {...fadeIn}>
                <AppearanceManager />
              </motion.div>
            )}

            {activeTab === 'payments' && (
              <motion.div key="payments" {...fadeIn}>
                <PaymentReports />
              </motion.div>
            )}

            {activeTab === 'dispatchers' && (
              <motion.div key="dispatchers" {...fadeIn}>
                <DispatchersManagement />
              </motion.div>
            )}

            {activeTab === 'corporate' && (
              <motion.div key="corporate" {...fadeIn}>
                <CorporateManagement />
              </motion.div>
            )}

            {activeTab === 'hotels' && (
              <motion.div key="hotels" {...fadeIn}>
                <HotelsManagement />
              </motion.div>
            )}

            {activeTab === 'email-settings' && (
              <motion.div key="email-settings" {...fadeIn}>
                <EmailSettings />
              </motion.div>
            )}

            {activeTab === 'sms-settings' && (
              <motion.div key="sms-settings" {...fadeIn}>
                <SMSSettings />
              </motion.div>
            )}

            {activeTab === 'email-templates' && (
              <motion.div key="email-templates" {...fadeIn}>
                <EmailTemplates />
              </motion.div>
            )}

            {activeTab === 'sms-templates' && (
              <motion.div key="sms-templates" {...fadeIn}>
                <SMSTemplates />
              </motion.div>
            )}

            {activeTab === 'notifications' && (
              <motion.div key="notifications" {...fadeIn}>
                <MassNotifications />
              </motion.div>
            )}

            {activeTab === 'admins' && (
              <motion.div key="admins" {...fadeIn}>
                <AdminManagement />
              </motion.div>
            )}

            {activeTab === 'integrations' && (
              <motion.div key="integrations" {...fadeIn}>
                <Integrations />
              </motion.div>
            )}

            {activeTab === 'performance' && (
              <motion.div key="performance" {...fadeIn}>
                <Performance />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}