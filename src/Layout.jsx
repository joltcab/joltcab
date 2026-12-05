import React from "react";
import Header from "./components/landing/Header";
import Footer from "./components/landing/Footer";
import DashboardFooter from "./components/shared/DashboardFooter";
import { RealtimeProvider } from "./components/realtime/RealtimeProvider";
import PWAInstaller from "./components/pwa/PWAInstaller";

export default function Layout({ children, currentPageName }) {
  console.log("🔍 LAYOUT - Current Page Name:", currentPageName);

  // ========================================
  // ⚠️ ADMIN PANEL - ABSOLUTAMENTE SIN HEADER/FOOTER
  // Cualquier página del panel admin (AdminPanel, AdminDashboard,
  // AdminSettings, AdminCities, etc.) o ruta que contenga "admin"
  // ========================================
  const isAdminPage =
    currentPageName?.toLowerCase().startsWith("admin") ||
    /\/admin/i.test(window.location.pathname);

  if (isAdminPage) {
    console.log("✅ ✅ ✅ ADMIN PAGE DETECTED - NO HEADER/FOOTER ✅ ✅ ✅", currentPageName);
    return (
      <RealtimeProvider>
        {children}
        <PWAInstaller />
      </RealtimeProvider>
    );
  }
  
  // ========================================
  // Páginas SIN Header/Footer
  // ========================================
  const noHeaderFooterPages = [
    // Auth pages
    "PassengerAuth",
    "DriverRegister", 
    "CorporateRegister", 
    "HotelRegister", 
    "DispatcherRegister",
    "DispatcherLogin",
    "PartnerRegister",
    "Register",
    "TestAuth",
    "Admin",
    
    // Dashboard pages
    "UserDashboard",
    "DriverDashboard",
    "CorporateDashboard",
    "CorporateUsers",
    "CorporateFutureRequests",
    "CorporatePayments",
    "CorporateTrips",
    "CorporateTripMap",
    "HotelDashboard",
    "DispatcherDashboard",
    "PartnerDashboard",
    "Profile",
    "Wallet",
    "Support",
    "CompleteVerification",
    "VerificationPending",
    "RideHistory",
    "RideDetail",
    "PaymentMethods",
    "TransactionHistory",
    "NotificationSettings",
    "DriverVerification",
    "DriverEarnings",
    "DriverPayments",
    "VehicleManagement",
    "VehicleDocuments",
    "PartnerProviders",
    "PartnerVehicles",
    "PartnerEarnings",
    "PartnerProfile",
    "PartnerBankDetails",
    "PartnerWallet",
    "PartnerReferrals",
    "CarRental",
    "TrackRide",
    "RoadsideAssistance",
    "ReportsDashboard",
    "LandlordConsole",
    "TenantSignup",
    "Billing",
    "BecomeRepresentative",
    "RepresentativeDashboard",
    "DispatcherMarketplace",
    "RepVerification",
    "VerificationAgent",
    "SystemAudit",
    "TenantSettings",
    "TenantSupportConsole",
    "SupportAgent",
    "DriverSupport",
    "IncidentTestRunner",
    "SupportDashboard",
    "DocumentVerificationSystem",
    "Notifications",
    "WeeklyReports",
    "DriverAccess",
    "DriverCommunity",
    "DriverPayouts",
    "CarrierRegister",
    "CarrierPortal",
  ];

  if (noHeaderFooterPages.includes(currentPageName)) {
    return (
      <RealtimeProvider>
        <div className="min-h-screen bg-background flex flex-col">
          <div className="flex-1">{children}</div>
          <DashboardFooter />
        </div>
        <PWAInstaller />
      </RealtimeProvider>
    );
  }

  // ========================================
  // Páginas CON Header/Footer (Home, Blog, Events, etc.)
  // ========================================
  const publicPages = [
    "Home",
    "Blog",
    "BlogPost",
    "Events",
    "Event",
    "Page",
    "Terms",
  ];

  if (publicPages.includes(currentPageName)) {
    console.log("🏠 Public page - WITH Header/Footer");
    return (
      <RealtimeProvider>
        <div className="min-h-screen flex flex-col bg-background">
          <Header language="en" setLanguage={() => {}} />
          
          <div className="flex-1">
            {children}
          </div>
          
          <Footer language="en" />
          <PWAInstaller />
        </div>
      </RealtimeProvider>
    );
  }

  // ========================================
  // DEFAULT: Dashboard footer para páginas no especificadas
  // ========================================
  console.log("⚠️ Unknown page - Dashboard layout by default");
  return (
    <RealtimeProvider>
      <div className="min-h-screen bg-background flex flex-col">
        <div className="flex-1">{children}</div>
        <DashboardFooter />
      </div>
      <PWAInstaller />
    </RealtimeProvider>
  );
}