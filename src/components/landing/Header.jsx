import React, { useState } from "react";
import { Menu, X, Globe, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { createPageUrl } from "@/utils";

export default function Header({ language, setLanguage }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const translations = {
    en: {
      passengers: "Passengers",
      drivers: "Drivers",
      business: "Business",
      hotels: "Hotels",
      dispatchers: "Dispatchers",
      blog: "Blog",
      contact: "Contact"
    },
    es: {
      passengers: "Pasajeros",
      drivers: "Conductores",
      business: "Empresas",
      hotels: "Hoteles",
      dispatchers: "Despachadores",
      blog: "Blog",
      contact: "Contacto"
    },
    fr: {
      passengers: "Passagers",
      drivers: "Chauffeurs",
      business: "Entreprises",
      hotels: "Hôtels",
      dispatchers: "Répartiteurs",
      blog: "Blog",
      contact: "Contact"
    },
    pt: {
      passengers: "Passageiros",
      drivers: "Motoristas",
      business: "Empresas",
      hotels: "Hotéis",
      dispatchers: "Despachantes",
      blog: "Blog",
      contact: "Contato"
    }
  };

  const t = translations[language] || translations.en;

  const menuItems = [
    { label: t.passengers, href: "#passengers" },
    { label: t.drivers, href: "#drivers" },
    { label: t.business, href: "#business" },
    { label: t.hotels, href: "#hotels" },
    { label: t.dispatchers, href: "#dispatchers" },
    { label: t.blog, href: createPageUrl("Blog"), isExternal: true },
  ];

  const languages = [
    { code: 'en', label: 'English', flag: '🇺🇸' },
    { code: 'es', label: 'Español', flag: '🇪🇸' },
    { code: 'fr', label: 'Français', flag: '🇫🇷' },
    { code: 'pt', label: 'Português', flag: '🇧🇷' },
  ];

  const currentLang = languages.find(l => l.code === language) || languages[0];

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <img
              src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68f7eae9d9887c2ac98e6d49/870b77da8_LogoAppjolt26.png"
              alt="JoltCab"
              className="h-12 w-12 rounded-xl shadow-md"
            />
            <div>
              <span className="text-2xl font-bold text-gray-900">JoltCab</span>
              <p className="text-xs text-gray-600 font-medium">Your Ride, Your Price</p>
            </div>
          </div>

          {/* Desktop Menu */}
          <nav className="hidden lg:flex items-center gap-8">
            {menuItems.map((item, index) => (
              item.isExternal ? (
                <a
                  key={index}
                  href={item.href}
                  className="text-gray-700 hover:text-[#15B46A] transition-colors font-medium relative group"
                >
                  {item.label}
                  <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-[#15B46A] transition-all group-hover:w-full"></span>
                </a>
              ) : (
                <a
                  key={index}
                  href={item.href}
                  className="text-gray-700 hover:text-[#15B46A] transition-colors font-medium relative group"
                >
                  {item.label}
                  <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-[#15B46A] transition-all group-hover:w-full"></span>
                </a>
              )
            ))}
          </nav>

          {/* Language Selector & Mobile Menu */}
          <div className="flex items-center gap-4">
            {/* Language Dropdown */}
            <div className="relative group">
              <Button
                variant="ghost"
                className="flex items-center gap-2 hover:bg-gray-100 rounded-full px-4"
              >
                <span className="text-xl">{currentLang.flag}</span>
                <Globe className="w-4 h-4 text-gray-700" />
              </Button>
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 overflow-hidden">
                {languages.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => setLanguage(lang.code)}
                    className={`w-full px-4 py-3 text-left hover:bg-gray-50 transition-colors flex items-center gap-3 ${
                      language === lang.code ? 'bg-[#15B46A]/10 text-[#15B46A] font-semibold' : 'text-gray-700'
                    }`}
                  >
                    <span className="text-xl">{lang.flag}</span>
                    <span>{lang.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              {mobileMenuOpen ? (
                <X className="w-6 h-6 text-gray-700" />
              ) : (
                <Menu className="w-6 h-6 text-gray-700" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden bg-white border-t border-gray-200 overflow-hidden"
          >
            <div className="px-4 py-6 space-y-4">
              {menuItems.map((item, index) => (
                item.isExternal ? (
                  <a
                    key={index}
                    href={item.href}
                    className="block py-3 px-4 text-gray-700 hover:bg-gray-50 hover:text-[#15B46A] rounded-lg transition-colors font-medium"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {item.label}
                  </a>
                ) : (
                  <a
                    key={index}
                    href={item.href}
                    className="block py-3 px-4 text-gray-700 hover:bg-gray-50 hover:text-[#15B46A] rounded-lg transition-colors font-medium"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {item.label}
                  </a>
                )
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}