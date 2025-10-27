
import React from "react";
import Header from "./components/landing/Header";
import Footer from "./components/landing/Footer";
import { RealtimeProvider } from "./components/realtime/RealtimeProvider";
import PWAInstaller from "./components/pwa/PWAInstaller";

export default function Layout({ children, currentPageName }) {
  console.log("🔍 LAYOUT - Current Page Name:", currentPageName);

  // ========================================
  // ⚠️ ADMIN PANEL - ABSOLUTAMENTE SIN HEADER/FOOTER
  // ========================================
  if (currentPageName === "AdminPanel" || 
      currentPageName === "adminpanel" || 
      currentPageName === "admin-panel" ||
      window.location.pathname.includes("adminpanel")) {
    console.log("✅ ✅ ✅ ADMIN PANEL DETECTED - NO HEADER/FOOTER ✅ ✅ ✅");
    return (
      <RealtimeProvider>
        {children}
        <PWAInstaller />
      </RealtimeProvider>
    );
  }
  
  // Páginas de autenticación (sin Header/Footer)
  const authPages = [
    "PassengerAuth",
    "DriverRegister", 
    "CorporateRegister", 
    "HotelRegister", 
    "DispatcherRegister",
    "DispatcherLogin", // Added DispatcherLogin
    "PartnerRegister",
    "Register",
    "TestAuth",
  ];

  if (authPages.includes(currentPageName)) {
    return (
      <RealtimeProvider>
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
          {children}
        </div>
        <PWAInstaller />
      </RealtimeProvider>
    );
  }

  // Dashboards (tienen DashboardHeader, no el Header global)
  const dashboardPages = [
    "UserDashboard",
    "DriverDashboard",
    "CorporateDashboard",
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
  ];

  if (dashboardPages.includes(currentPageName)) {
    return (
      <RealtimeProvider>
        {children}
        <PWAInstaller />
      </RealtimeProvider>
    );
  }

  // TODAS LAS DEMÁS PÁGINAS = Header + Footer
  console.log("🏠 Landing page - WITH Header/Footer");
  return (
    <RealtimeProvider>
      <div className="min-h-screen flex flex-col bg-white">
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
