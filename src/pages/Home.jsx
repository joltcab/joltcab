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

// ✅ CORRECTO: Imports de base44
import { base44 } from "@/api/base44Client";
import { createPageUrl } from "@/utils";
import { Shield } from "lucide-react";

export default function Home() {
  const [language, setLanguage] = useState(defaultLanguage);
  const [showAdminLink, setShowAdminLink] = useState(false);
  const t = translations[language];

  useEffect(() => {
    checkAdmin();
  }, []);

  const checkAdmin = async () => {
    try {
      const user = await base44.auth.me();
      if (user && user.role === 'admin') {
        setShowAdminLink(true);
      }
    } catch (error) {
      // Not logged in or not admin
      console.error("Failed to check admin status:", error);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Admin Quick Access Button - FIXED */}
      {showAdminLink && (
        <div className="fixed bottom-8 right-8 z-50">
          <a
            href={createPageUrl("AdminPanel")}
            className="flex items-center gap-2 bg-gradient-to-r from-red-600 to-red-700 text-white px-6 py-3 rounded-full shadow-2xl hover:shadow-3xl transition-all hover:scale-105 animate-pulse"
          >
            <Shield className="w-5 h-5" />
            <span className="font-semibold">Admin Panel</span>
          </a>
        </div>
      )}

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