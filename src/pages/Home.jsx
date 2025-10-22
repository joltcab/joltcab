import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { createPageUrl } from "@/utils";
import { Shield, Menu, X, MessageCircle, Download, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Home() {
  const [showAdminLink, setShowAdminLink] = useState(false);
  const [language, setLanguage] = useState('en');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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
      console.log("User not admin or not logged in");
    }
  };

  const translations = {
    en: {
      title: "Your Ride, Your Price",
      subtitle: "Request a taxi, negotiate your fare, and travel safely.",
      whatsapp: "Request via WhatsApp",
      download: "Download App"
    },
    es: {
      title: "Tu Viaje, a Tu Precio",
      subtitle: "Solicita tu taxi, negocia la tarifa y viaja seguro.",
      whatsapp: "Solicitar por WhatsApp",
      download: "Descargar App"
    }
  };

  const t = translations[language] || translations.en;

  return (
    <div className="min-h-screen bg-white">
      {/* Admin Quick Access Button */}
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

      {/* Header */}
      <header className="sticky top-0 z-40 bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <img
                src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68f7eae9d9887c2ac98e6d49/870b77da8_LogoAppjolt26.png"
                alt="JoltCab"
                className="h-12 w-12 rounded-xl"
              />
              <span className="text-2xl font-bold text-gray-900">JoltCab</span>
            </div>

            {/* Desktop Menu */}
            <nav className="hidden md:flex items-center gap-6">
              <a href="#passengers" className="text-gray-700 hover:text-[#15B46A] transition-colors font-medium">
                Passengers
              </a>
              <a href="#drivers" className="text-gray-700 hover:text-[#15B46A] transition-colors font-medium">
                Drivers
              </a>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setLanguage(language === 'en' ? 'es' : 'en')}
                className="rounded-full"
              >
                <Globe className="w-5 h-5 text-gray-700" />
              </Button>
              <Button
                variant="outline"
                className="rounded-full border-2 border-[#15B46A] text-[#15B46A] hover:bg-[#15B46A] hover:text-white"
                onClick={() => window.open("#", "_blank")}
              >
                <Download className="w-4 h-4 mr-2" />
                {t.download}
              </Button>
              <Button
                className="rounded-full bg-[#15B46A] hover:bg-[#0F9456] text-white shadow-lg"
                onClick={() => window.open("https://wa.me/14707484747?text=Hello%20JoltCab,%20I%20need%20a%20ride", "_blank")}
              >
                <MessageCircle className="w-4 h-4 mr-2" />
                {t.whatsapp}
              </Button>
            </nav>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-t border-gray-200">
            <div className="px-4 py-6 space-y-4">
              <a href="#passengers" className="block py-3 text-gray-700 hover:text-[#15B46A] transition-colors font-medium">
                Passengers
              </a>
              <a href="#drivers" className="block py-3 text-gray-700 hover:text-[#15B46A] transition-colors font-medium">
                Drivers
              </a>
              <Button
                variant="outline"
                className="w-full rounded-full border-2 border-[#15B46A] text-[#15B46A]"
                onClick={() => window.open("#", "_blank")}
              >
                <Download className="w-4 h-4 mr-2" />
                {t.download}
              </Button>
              <Button
                className="w-full rounded-full bg-[#15B46A] hover:bg-[#0F9456] text-white"
                onClick={() => window.open("https://wa.me/14707484747?text=Hello%20JoltCab,%20I%20need%20a%20ride", "_blank")}
              >
                <MessageCircle className="w-4 h-4 mr-2" />
                {t.whatsapp}
              </Button>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="relative pt-20 pb-32 overflow-hidden bg-gradient-to-br from-gray-50 via-white to-green-50">
        <div className="absolute top-20 right-0 w-96 h-96 bg-[#15B46A]/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-[#15B46A]/5 rounded-full blur-3xl"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center">
            <div className="inline-block mb-6">
              <span className="bg-[#15B46A]/10 text-[#15B46A] px-6 py-2 rounded-full text-sm font-semibold">
                🚕 Smart Transportation
              </span>
            </div>

            <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-gray-900 mb-6 leading-tight">
              {t.title}
            </h1>

            <p className="text-xl md:text-2xl text-gray-600 mb-10 max-w-3xl mx-auto leading-relaxed">
              {t.subtitle}
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                size="lg"
                className="rounded-full bg-[#15B46A] hover:bg-[#0F9456] text-white px-8 py-6 text-lg shadow-xl shadow-green-500/30"
                onClick={() => window.open("https://wa.me/14707484747?text=Hello%20JoltCab,%20I%20need%20a%20ride", "_blank")}
              >
                <MessageCircle className="w-5 h-5 mr-2" />
                {t.whatsapp}
              </Button>

              <Button
                size="lg"
                variant="outline"
                className="rounded-full border-2 border-gray-900 text-gray-900 hover:bg-gray-900 hover:text-white px-8 py-6 text-lg"
                onClick={() => window.open("#", "_blank")}
              >
                <Download className="w-5 h-5 mr-2" />
                {t.download}
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Passengers Section */}
      <section id="passengers" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="bg-[#15B46A]/10 text-[#15B46A] px-4 py-2 rounded-full text-sm font-semibold inline-block mb-4">
              For Passengers
            </span>
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Travel Your Way, Pay What's Fair
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              With JoltCab, you're in control. Negotiate your fare and arrive at your destination with confidence.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-gradient-to-br from-gray-50 to-white p-8 rounded-3xl shadow-lg">
              <div className="w-16 h-16 bg-[#15B46A]/10 rounded-full flex items-center justify-center mb-6">
                <span className="text-3xl">💰</span>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Fair Prices</h3>
              <p className="text-gray-600">You propose, the driver accepts. No surprises.</p>
            </div>

            <div className="bg-gradient-to-br from-gray-50 to-white p-8 rounded-3xl shadow-lg">
              <div className="w-16 h-16 bg-[#15B46A]/10 rounded-full flex items-center justify-center mb-6">
                <span className="text-3xl">🕐</span>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">24/7 Available</h3>
              <p className="text-gray-600">Request your taxi whenever you need it.</p>
            </div>

            <div className="bg-gradient-to-br from-gray-50 to-white p-8 rounded-3xl shadow-lg">
              <div className="w-16 h-16 bg-[#15B46A]/10 rounded-full flex items-center justify-center mb-6">
                <span className="text-3xl">🛡️</span>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Safe Rides</h3>
              <p className="text-gray-600">Verified drivers and real-time tracking.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Drivers Section */}
      <section id="drivers" className="py-20 bg-gradient-to-br from-gray-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="bg-purple-100 text-purple-700 px-4 py-2 rounded-full text-sm font-semibold inline-block mb-4">
              For Drivers
            </span>
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Drive, Earn, and Grow with JoltCab
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Join our driver network and enjoy better earnings with total transparency.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white p-8 rounded-3xl shadow-lg">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mb-6">
                <span className="text-3xl">📈</span>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Earn More</h3>
              <p className="text-gray-600">No abusive commissions. You decide which rides to accept.</p>
            </div>

            <div className="bg-white p-8 rounded-3xl shadow-lg">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mb-6">
                <span className="text-3xl">📅</span>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Flexible Schedule</h3>
              <p className="text-gray-600">Work when you want, without pressure.</p>
            </div>

            <div className="bg-white p-8 rounded-3xl shadow-lg">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mb-6">
                <span className="text-3xl">💳</span>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Fast Payments</h3>
              <p className="text-gray-600">Receive your payments instantly.</p>
            </div>
          </div>

          <div className="text-center mt-12">
            <Button
              size="lg"
              className="rounded-full bg-gray-900 hover:bg-gray-800 text-white px-10 shadow-lg"
              onClick={() => window.location.href = createPageUrl("DriverRegister")}
            >
              Register as a Driver
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white pt-16 pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-12 mb-12">
            {/* Brand */}
            <div>
              <div className="flex items-center gap-3 mb-4">
                <img
                  src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68f7eae9d9887c2ac98e6d49/870b77da8_LogoAppjolt26.png"
                  alt="JoltCab"
                  className="h-12 w-12 rounded-xl"
                />
                <span className="text-2xl font-bold">JoltCab</span>
              </div>
              <p className="text-gray-400 leading-relaxed">
                Your ride, your price. Smart transportation without complications.
              </p>
            </div>

            {/* Services */}
            <div>
              <h3 className="font-bold text-lg mb-4">Services</h3>
              <ul className="space-y-3">
                <li><a href="#passengers" className="text-gray-400 hover:text-[#15B46A] transition-colors">For Passengers</a></li>
                <li><a href="#drivers" className="text-gray-400 hover:text-[#15B46A] transition-colors">For Drivers</a></li>
                <li><a href="#" className="text-gray-400 hover:text-[#15B46A] transition-colors">For Companies</a></li>
              </ul>
            </div>

            {/* Legal */}
            <div>
              <h3 className="font-bold text-lg mb-4">Legal</h3>
              <ul className="space-y-3">
                <li><a href="#" className="text-gray-400 hover:text-[#15B46A] transition-colors">Terms & Conditions</a></li>
                <li><a href="#" className="text-gray-400 hover:text-[#15B46A] transition-colors">Privacy Policy</a></li>
                <li><a href="#" className="text-gray-400 hover:text-[#15B46A] transition-colors">FAQ</a></li>
              </ul>
            </div>

            {/* Contact */}
            <div>
              <h3 className="font-bold text-lg mb-4">Contact</h3>
              <ul className="space-y-3 text-gray-400">
                <li>info@joltcab.com</li>
                <li>+1 470 748 4747</li>
                <li>Atlanta, Georgia, USA</li>
              </ul>
            </div>
          </div>

          <div className="pt-8 border-t border-gray-800 text-center text-gray-400">
            <p>© 2024 JoltCab. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}