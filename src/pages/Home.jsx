import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useTranslation } from "../components/i18n/useTranslation";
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
import PWAInstallPrompt from "../components/pwa/PWAInstallPrompt";

export default function Home() {
  const [user, setUser] = useState(null);
  const { t, language, changeLanguage } = useTranslation();

  useEffect(() => {
    checkUser();
    registerServiceWorker();
  }, []);

  const checkUser = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);
    } catch (error) {
      // User not logged in
    }
  };

  const registerServiceWorker = async () => {
    if ('serviceWorker' in navigator) {
      try {
        const registration = await navigator.serviceWorker.register('/sw.js');
        console.log('✅ Service Worker registered:', registration);
        
        // Request notification permission
        if ('Notification' in window && Notification.permission === 'default') {
          setTimeout(() => {
            Notification.requestPermission();
          }, 5000);
        }
      } catch (error) {
        console.error('❌ Service Worker registration failed:', error);
      }
    }
  };

  // Get translations for landing page
  const landing = t('landing') || {};

  return (
    <div className="min-h-screen bg-white">
      <Header user={user} language={language} setLanguage={changeLanguage} />
      <Hero t={landing.hero || {}} />
      <HowItWorks t={landing.howItWorks || {}} />
      <PassengerSection t={landing.passengers || {}} />
      <DriverSection t={landing.drivers || {}} />
      <BusinessSection t={landing.business || {}} />
      <HotelSection t={landing.hotels || {}} />
      <DispatcherSection t={landing.dispatchers || {}} />
      <WhatsAppSection t={landing.whatsapp || {}} />
      <Testimonials t={landing.testimonials || {}} />
      <CoverageMap t={landing.coverage || {}} />
      <Footer language={language} />
      
      {/* PWA Install Prompt */}
      <PWAInstallPrompt />
    </div>
  );
}