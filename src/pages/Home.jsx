import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { createPageUrl } from "@/utils";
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

export default function Home() {
  const [language, setLanguage] = useState('en');
  const [showAdminLink, setShowAdminLink] = useState(false);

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
      console.log("User not admin or not logged in");
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {showAdminLink && (
        <a
          href={createPageUrl("AdminPanel")}
          className="fixed bottom-8 right-8 z-50 flex items-center gap-2 bg-gradient-to-r from-red-600 to-red-700 text-white px-6 py-3 rounded-full shadow-2xl hover:shadow-3xl transition-all hover:scale-105"
          style={{ animation: 'pulse 2s infinite' }}
        >
          <span className="text-xl">🛡️</span>
          <span className="font-semibold">Admin Panel</span>
        </a>
      )}

      <Header language={language} setLanguage={setLanguage} />
      <Hero language={language} />
      <HowItWorks language={language} />
      <PassengerSection language={language} />
      <DriverSection language={language} />
      <BusinessSection language={language} />
      <HotelSection language={language} />
      <DispatcherSection language={language} />
      <WhatsAppSection language={language} />
      <Testimonials language={language} />
      <CoverageMap language={language} />
      <Footer language={language} />
    </div>
  );
}