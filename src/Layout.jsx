import React from "react";
import Header from "./components/landing/Header";
import Footer from "./components/landing/Footer";
import { RealtimeProvider } from "./components/realtime/RealtimeProvider";
import PWAInstaller from "./components/pwa/PWAInstaller";

export default function Layout({ children, currentPageName }) {
  console.log("🔍 Current Page:", currentPageName);

  // ⚠️ ADMIN PANEL - SIN NADA, SOLO EL CHILDREN
  if (currentPageName === "AdminPanel") {
    console.log("✅ AdminPanel detected - NO Header/Footer");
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
    "PartnerRegister",
    "Register",
    "TestAuth",
  ];

  if (authPages.includes(currentPageName)) {
    console.log("🔐 Auth page - NO Header/Footer");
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
    console.log("📊 Dashboard page - NO Header global");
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