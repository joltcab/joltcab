import React, { useState } from "react";
import { Menu, X, Globe, LogIn, UserPlus, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { motion, AnimatePresence } from "framer-motion";
import { createPageUrl } from "@/utils";
import { base44 } from "@/api/base44Client";

export default function Header({ user, language, setLanguage }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const translations = {
    en: {
      passengers: "Passengers",
      drivers: "Drivers",
      business: "Business",
      hotels: "Hotels",
      dispatchers: "Dispatchers",
      login: "Login",
      signup: "Sign Up",
      dashboard: "Dashboard",
      profile: "Profile",
      logout: "Logout"
    },
    es: {
      passengers: "Pasajeros",
      drivers: "Conductores",
      business: "Empresas",
      hotels: "Hoteles",
      dispatchers: "Despachadores",
      login: "Iniciar Sesión",
      signup: "Registrarse",
      dashboard: "Panel",
      profile: "Perfil",
      logout: "Cerrar Sesión"
    },
    fr: {
      passengers: "Passagers",
      drivers: "Chauffeurs",
      business: "Entreprises",
      hotels: "Hôtels",
      dispatchers: "Répartiteurs",
      login: "Connexion",
      signup: "S'inscrire",
      dashboard: "Tableau de bord",
      profile: "Profil",
      logout: "Déconnexion"
    },
    pt: {
      passengers: "Passageiros",
      drivers: "Motoristas",
      business: "Empresas",
      hotels: "Hotéis",
      dispatchers: "Despachantes",
      login: "Entrar",
      signup: "Cadastrar",
      dashboard: "Painel",
      profile: "Perfil",
      logout: "Sair"
    }
  };

  const t = translations[language] || translations.en;

  const menuItems = [
    { label: t.passengers, href: "#passengers" },
    { label: t.drivers, href: "#drivers" },
    { label: t.business, href: "#business" },
    { label: t.hotels, href: "#hotels" },
    { label: t.dispatchers, href: "#dispatchers" },
  ];

  const languages = [
    { code: 'en', label: 'English', flag: '🇺🇸' },
    { code: 'es', label: 'Español', flag: '🇪🇸' },
    { code: 'fr', label: 'Français', flag: '🇫🇷' },
    { code: 'pt', label: 'Português', flag: '🇧🇷' },
  ];

  const currentLang = languages.find(l => l.code === language) || languages[0];

  const handleLogout = () => {
    base44.auth.logout();
  };

  const getDashboardUrl = () => {
    const dashboards = {
      user: "UserDashboard",
      driver: "DriverDashboard",
      corporate: "CorporateDashboard",
      hotel: "HotelDashboard",
      dispatcher: "DispatcherDashboard",
      admin: "AdminPanel"
    };
    return createPageUrl(dashboards[user?.role] || "UserDashboard");
  };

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
              <a
                key={index}
                href={item.href}
                className="text-gray-700 hover:text-[#15B46A] transition-colors font-medium relative group"
              >
                {item.label}
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-[#15B46A] transition-all group-hover:w-full"></span>
              </a>
            ))}
          </nav>

          {/* Right Side: Language + Auth Buttons */}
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

            {/* Auth Buttons / User Menu - Desktop */}
            <div className="hidden lg:flex items-center gap-3">
              {user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="flex items-center gap-2 px-4 py-2 rounded-full hover:bg-gray-100 transition-colors">
                      <div className="w-10 h-10 bg-gradient-to-br from-[#15B46A] to-[#0F9456] rounded-full flex items-center justify-center text-white font-bold shadow-md">
                        {user.full_name?.charAt(0).toUpperCase() || "U"}
                      </div>
                      <span className="font-medium text-gray-900">{user.full_name}</span>
                      <ChevronDown className="w-4 h-4 text-gray-500" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuItem onClick={() => window.location.href = getDashboardUrl()}>
                      {t.dashboard}
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => window.location.href = createPageUrl("Profile")}>
                      {t.profile}
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleLogout} className="text-red-600">
                      {t.logout}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <>
                  <Button
                    variant="ghost"
                    className="text-gray-700 hover:text-[#15B46A] font-medium"
                    onClick={() => window.location.href = createPageUrl("PassengerAuth")}
                  >
                    <LogIn className="w-4 h-4 mr-2" />
                    {t.login}
                  </Button>
                  <Button
                    className="bg-[#15B46A] hover:bg-[#0F9456] text-white font-medium px-6 rounded-full shadow-md"
                    onClick={() => window.location.href = createPageUrl("PassengerAuth")}
                  >
                    <UserPlus className="w-4 h-4 mr-2" />
                    {t.signup}
                  </Button>
                </>
              )}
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
                <a
                  key={index}
                  href={item.href}
                  className="block py-3 px-4 text-gray-700 hover:bg-gray-50 hover:text-[#15B46A] rounded-lg transition-colors font-medium"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {item.label}
                </a>
              ))}

              {/* Auth Buttons - Mobile */}
              {user ? (
                <div className="pt-4 border-t border-gray-200 space-y-3">
                  <button
                    className="w-full flex items-center gap-3 p-4 bg-gray-50 rounded-lg"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      window.location.href = getDashboardUrl();
                    }}
                  >
                    <div className="w-10 h-10 bg-[#15B46A] rounded-full flex items-center justify-center text-white font-bold">
                      {user.full_name?.charAt(0).toUpperCase() || "U"}
                    </div>
                    <div className="flex-1 text-left">
                      <p className="font-semibold text-gray-900">{user.full_name}</p>
                      <p className="text-sm text-gray-600">{t.dashboard}</p>
                    </div>
                  </button>
                  <Button
                    variant="outline"
                    className="w-full text-red-600 border-red-600 hover:bg-red-50"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      handleLogout();
                    }}
                  >
                    {t.logout}
                  </Button>
                </div>
              ) : (
                <div className="flex flex-col gap-3 pt-4 border-t border-gray-200">
                  <Button
                    variant="outline"
                    className="w-full justify-center"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      window.location.href = createPageUrl("PassengerAuth");
                    }}
                  >
                    <LogIn className="w-4 h-4 mr-2" />
                    {t.login}
                  </Button>
                  <Button
                    className="w-full bg-[#15B46A] hover:bg-[#0F9456] text-white"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      window.location.href = createPageUrl("PassengerAuth");
                    }}
                  >
                    <UserPlus className="w-4 h-4 mr-2" />
                    {t.signup}
                  </Button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}