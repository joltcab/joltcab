import React from "react";
import Header from "./components/landing/Header";
import Footer from "./components/landing/Footer";
import { RealtimeProvider } from "./components/realtime/RealtimeProvider";
import PWAInstaller from "./components/pwa/PWAInstaller";

export default function Layout({ children, currentPageName }) {
  // Páginas que NO deben tener layout (son full-custom o tienen su propio layout)
  const noLayoutPages = [
    "Home",  // Home tiene su propio Header/Footer integrado
    "AdminPanel",  // Panel admin tiene su propio layout
    "TrackRide",  // Tracking en tiempo real, vista limpia
  ];
  
  // Páginas públicas de autenticación (sin layout, solo contenido)
  const authPages = [
    "PassengerAuth",
    "DriverRegister", 
    "CorporateRegister", 
    "HotelRegister", 
    "DispatcherRegister",
    "PartnerRegister",
    "Register",
    "TestAuth",
    "CompleteVerification",
    "VerificationPending"
  ];

  // Si es una página sin layout, mostrar solo contenido
  if (noLayoutPages.includes(currentPageName) || authPages.includes(currentPageName)) {
    return (
      <RealtimeProvider>
        {children}
        <PWAInstaller />
      </RealtimeProvider>
    );
  }

  // Para el resto de páginas: Header + Contenido + Footer
  return (
    <RealtimeProvider>
      <div className="min-h-screen flex flex-col bg-white">
        <Header language="en" setLanguage={() => {}} />
        
        {/* Espaciado para el header fijo */}
        <div className="pt-20">
          {children}
        </div>
        
        <Footer language="en" />
        <PWAInstaller />
      </div>
    </RealtimeProvider>
  );
}