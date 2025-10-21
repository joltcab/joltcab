import React, { useState, useEffect } from "react";
import { translations, defaultLanguage } from "../config/languages";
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
  const [language, setLanguage] = useState(defaultLanguage);
  const t = translations[language];

  return (
    <div className="min-h-screen bg-white">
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