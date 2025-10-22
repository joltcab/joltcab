import React, { useState, useEffect } from "react";
import { translations, defaultLanguage } from "../components/languages";
import Header from "../components/landing/Header";
import Hero from "../components/landing/Hero";
import HowItWorks from "../components/landing/HowItWorks";
import PassengerSection from "../components/landing/PassengerSection";
import DriverSection from "../components/landing/DriverSection";
import BusinessSection from "../components/landing/BusinessSection";
import HotelSection from "../components/landing/HotelSection";
import DispatcherSection from "../components/landing/DispatcherSection";
import WhatsAppSection from "../components/landing/WhatsAppSection";
import Testimonials from "../components/landing/Testimonials";
import CoverageMap from "../components/landing/CoverageMap";
import Footer from "../components/landing/Footer";
import { base44 } from "@/api/base44Client";
import { createPageUrl } from "@/utils";
import { Shield, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Home() {
  const [language, setLanguage] = useState(defaultLanguage);
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const t = translations[language];

  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);
      if (userData && userData.role === 'admin') {
        setIsAdmin(true);
      }
    } catch (error) {
      // Not logged in
      console.log("Not logged in");
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* 🔥 BOTÓN FLOTANTE SIEMPRE VISIBLE - Para acceso rápido */}
      <div className="fixed bottom-8 right-8 z-50 flex flex-col gap-3">
        {/* Admin Panel Button (siempre visible para pruebas) */}
        <Button
          onClick={() => window.location.href = createPageUrl("AdminPanel")}
          className="bg-gradient-to-r from-red-600 to-red-700 text-white px-6 py-4 rounded-full shadow-2xl hover:shadow-3xl transition-all hover:scale-105 animate-pulse"
        >
          <Shield className="w-5 h-5 mr-2" />
          <span className="font-semibold">Admin Panel</span>
        </Button>

        {/* Login/Dashboard Button */}
        {!user && (
          <Button
            onClick={() => base44.auth.redirectToLogin()}
            className="bg-gradient-to-r from-[#15B46A] to-[#0F9456] text-white px-6 py-4 rounded-full shadow-2xl hover:shadow-3xl transition-all hover:scale-105"
          >
            <Settings className="w-5 h-5 mr-2" />
            <span className="font-semibold">Login</span>
          </Button>
        )}

        {user && !isAdmin && (
          <Button
            onClick={() => window.location.href = createPageUrl("UserDashboard")}
            className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-4 rounded-full shadow-2xl hover:shadow-3xl transition-all hover:scale-105"
          >
            <Settings className="w-5 h-5 mr-2" />
            <span className="font-semibold">Dashboard</span>
          </Button>
        )}
      </div>

      <Header language={language} setLanguage={setLanguage} t={t.header} />
      <main>
        <Hero t={t.hero} />
        <HowItWorks t={t.howItWorks} />
        <PassengerSection t={t.passengers} />
        <DriverSection t={t.drivers} />
        <BusinessSection t={t.corporate} />
        <HotelSection t={t.hotels} />
        <DispatcherSection t={t.dispatcher} />
        <WhatsAppSection t={t.whatsApp} />
        <Testimonials t={t.testimonials} />
        <CoverageMap t={t.coverage} />
      </main>
      <Footer t={t.footer} />
    </div>
  );
}