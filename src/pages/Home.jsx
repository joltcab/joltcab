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
import { I18nProvider } from "../components/i18n/useTranslation";

export default function Home() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);
    } catch (error) {
      // User not logged in
    }
  };

  return (
    <I18nProvider>
      <div className="min-h-screen bg-white">
        <Header user={user} />
        <Hero />
        <HowItWorks />
        <PassengerSection />
        <DriverSection />
        <BusinessSection />
        <HotelSection />
        <DispatcherSection />
        <WhatsAppSection />
        <Testimonials />
        <CoverageMap />
        <Footer />
      </div>
    </I18nProvider>
  );
}