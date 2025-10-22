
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

// Assuming these are available in your project. Adjust paths if necessary.
// For demonstration, I'm assuming 'base44' is an API service and 'createPageUrl' is a utility.
// 'Shield' is an icon component, common from libraries like 'lucide-react' or a custom one.
import { base44 } from "../services/base44"; // Adjust path as per your project structure
import { createPageUrl } from "../utils/url"; // Adjust path as per your project structure
import { Shield } from "lucide-react"; // Or from your icon library/component path, e.g., "../components/icons/Shield"

export default function Home() {
  const [language, setLanguage] = useState(defaultLanguage);
  const [showAdminLink, setShowAdminLink] = useState(false);
  const t = translations[language];

  useEffect(() => {
    checkAdmin();
  }, []);

  const checkAdmin = async () => {
    try {
      // Assuming base44.auth.me() returns user object with a 'role' property.
      // This might involve fetching a session token or hitting an authentication endpoint.
      const user = await base44.auth.me();
      if (user && user.role === 'admin') {
        setShowAdminLink(true);
      }
    } catch (error) {
      // Not logged in or not admin, or API call failed.
      // In a real application, you might log the error or handle it more specifically.
      console.error("Failed to check admin status:", error);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Admin Quick Access Button */}
      {showAdminLink && (
        <div className="fixed bottom-8 right-8 z-50">
          <a
            href={createPageUrl("AdminDashboard")}
            className="flex items-center gap-2 bg-gradient-to-r from-red-600 to-red-700 text-white px-6 py-3 rounded-full shadow-2xl hover:shadow-3xl transition-all hover:scale-105"
          >
            <Shield className="w-5 h-5" />
            <span className="font-semibold">Admin Dashboard</span>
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
