import React from "react";
import Header from "./components/landing/Header";
import Footer from "./components/landing/Footer";
import { RealtimeProvider } from "./components/realtime/RealtimeProvider";
import PWAInstaller from "./components/pwa/PWAInstaller";

export default function Layout({ children, currentPageName }) {
  // Páginas que NO deben tener layout (tienen su propio Header/Footer completo)
  const noLayoutPages = [
    "Home",  // Home tiene Header/Footer integrado
    "AdminPanel",  // Panel admin tiene su propio layout completo
    "TrackRide",  // Vista de tracking limpia (fullscreen map)
  ];
  
  // Páginas de autenticación (sin Header/Footer, solo formulario)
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

  // Páginas de dashboard (sin Header/Footer global, tienen su propio dashboard header)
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
  ];

  // Si es página sin layout, solo contenido
  if (noLayoutPages.includes(currentPageName)) {
    return (
      <RealtimeProvider>
        {children}
        <PWAInstaller />
      </RealtimeProvider>
    );
  }

  // Si es página de auth, sin Header/Footer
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

  // Si es dashboard, sin Header/Footer global (tienen su propio DashboardHeader)
  if (dashboardPages.includes(currentPageName)) {
    return (
      <RealtimeProvider>
        {children}
        <PWAInstaller />
      </RealtimeProvider>
    );
  }

  // Para TODAS las demás páginas (Blog, BlogPost, Events, etc.): Header + Contenido + Footer
  return (
    <RealtimeProvider>
      <div className="min-h-screen flex flex-col bg-white">
        <Header language="en" setLanguage={() => {}} />
        
        {/* Espaciado para el header fijo */}
        <div className="pt-20 flex-1">
          {children}
        </div>
        
        <Footer language="en" />
        <PWAInstaller />
      </div>
    </RealtimeProvider>
  );
}