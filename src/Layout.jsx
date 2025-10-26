import React from "react";
import Header from "./components/landing/Header";
import Footer from "./components/landing/Footer";
import { RealtimeProvider } from "./components/realtime/RealtimeProvider";
import PWAInstaller from "./components/pwa/PWAInstaller";

export default function Layout({ children, currentPageName }) {
  // SOLO estas páginas NO tienen Header/Footer (tienen diseño completo propio)
  const fullCustomLayoutPages = [
    "AdminPanel",  // Panel admin tiene su propio layout completo
  ];
  
  // Páginas de autenticación (Header simple + formulario)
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

  // Admin Panel = sin layout
  if (fullCustomLayoutPages.includes(currentPageName)) {
    return (
      <RealtimeProvider>
        {children}
        <PWAInstaller />
      </RealtimeProvider>
    );
  }

  // Auth = Header simple + formulario
  if (authPages.includes(currentPageName)) {
    return (
      <RealtimeProvider>
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
          <Header language="en" setLanguage={() => {}} />
          <div className="pt-20">
            {children}
          </div>
        </div>
        <PWAInstaller />
      </RealtimeProvider>
    );
  }

  // Dashboards = sin Header global
  if (dashboardPages.includes(currentPageName)) {
    return (
      <RealtimeProvider>
        {children}
        <PWAInstaller />
      </RealtimeProvider>
    );
  }

  // TODAS LAS DEMÁS PÁGINAS = Header + Footer
  // (Home, Blog, BlogPost, Events, Event, Page, etc.)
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