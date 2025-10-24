import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { createPageUrl } from "@/utils";
import { I18nProvider, useTranslation } from "../components/i18n/useTranslation";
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

function HomeContent() {
  const [user, setUser] = useState(null);
  const { t, language, changeLanguage } = useTranslation();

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

  // Get translations for landing page
  const landingTranslations = t('landing', {});

  return (
    <div className="min-h-screen bg-white">
      <Header user={user} language={language} setLanguage={changeLanguage} />
      <Hero t={landingTranslations.hero || {}} />
      <HowItWorks t={landingTranslations.howItWorks || {}} />
      <PassengerSection t={landingTranslations.passengers || {}} />
      <DriverSection t={landingTranslations.drivers || {}} />
      <BusinessSection t={landingTranslations.business || {}} />
      <HotelSection t={landingTranslations.hotels || {}} />
      <DispatcherSection t={landingTranslations.dispatchers || {}} />
      <WhatsAppSection t={landingTranslations.whatsapp || {}} />
      <Testimonials t={landingTranslations.testimonials || {}} />
      <CoverageMap t={landingTranslations.coverage || {}} />
      <Footer language={language} />
    </div>
  );
}

export default function Home() {
  return (
    <I18nProvider>
      <HomeContent />
    </I18nProvider>
  );
}