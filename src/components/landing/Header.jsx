import React, { useState, useEffect } from "react";
import { Menu, ChevronDown, LogOut, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { motion, AnimatePresence } from "framer-motion";
import { createPageUrl } from "@/utils";
import { base44 } from "@/api/base44Client";
import { useAppearanceSettings } from "../appearance/useAppearanceSettings";

export default function Header({ language, setLanguage }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [user, setUser] = useState(null);
  const { header } = useAppearanceSettings();

  useEffect(() => {
    checkAuth();
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const checkAuth = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);
    } catch (error) {
      setUser(null);
    }
  };

  const handleDashboard = () => {
    if (user) {
      const dashboards = {
        user: "UserDashboard",
        driver: "DriverDashboard",
        corporate: "CorporateDashboard",
        hotel: "HotelDashboard",
        dispatcher: "DispatcherDashboard",
        admin: "AdminPanel"
      };
      window.location.href = createPageUrl(dashboards[user.role] || "UserDashboard");
    }
  };

  const handleLogout = async () => {
    try {
      await base44.auth.logout();
      window.location.href = createPageUrl("Home");
    } catch (error) {
      console.error("Error logging out:", error);
    }
  };

  const handleNavClick = (e, url) => {
    setMobileMenuOpen(false);
    if (url.startsWith('#')) {
      e.preventDefault();
      const element = document.querySelector(url);
      if (element) {
        const headerOffset = 80;
        const elementPosition = element.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth'
        });
      }
    }
  };

  const loginOptions = [
    { label: "Passenger Login", route: "PassengerAuth" },
    { label: "Driver Login", route: "DriverRegister" },
    { label: "Corporate Login", route: "CorporateRegister" },
    { label: "Hotel Login", route: "HotelRegister" },
  ];

  const signUpOptions = [
    { label: "Sign Up as Passenger", route: "PassengerAuth" },
    { label: "Sign Up as Driver", route: "DriverRegister" },
    { label: "Sign Up as Corporate", route: "CorporateRegister" },
    { label: "Sign Up as Hotel", route: "HotelRegister" },
  ];

  const defaultMenuItems = [
    { label: "Services", url: "#services" },
    { label: "How It Works", url: "#how-it-works" },
    { label: "Coverage", url: "#coverage" },
    { label: "Blog", url: createPageUrl("Blog") }
  ];

  const menuItems = header.menu_items?.length > 0 ? header.menu_items : defaultMenuItems;

  return (
    <>
      {/* Header Principal */}
      <header 
        className={`fixed top-0 left-0 right-0 z-[9999] transition-all duration-300 ${
          isScrolled ? 'bg-white shadow-lg' : 'bg-white shadow-md'
        }`}
        style={{ position: 'fixed', width: '100%' }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-20">
            
            {/* LOGO - Izquierda */}
            <div 
              className="flex items-center gap-2 cursor-pointer z-[10000]" 
              onClick={() => window.location.href = createPageUrl("Home")}
              style={{ flexShrink: 0 }}
            >
              <img
                src={header.logo_url || "https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68f7eae9d9887c2ac98e6d49/870b77da3_LogoAppjolt26.png"}
                alt={header.site_name || "JoltCab"}
                className="h-10 w-10 sm:h-12 sm:w-12 rounded-xl shadow-md"
              />
              <span className="text-lg sm:text-2xl font-bold text-gray-900 hidden sm:inline">
                {header.site_name || "JoltCab"}
              </span>
            </div>

            {/* MENÚ DESKTOP - Centro/Derecha (hidden en mobile) */}
            <div className="hidden lg:flex items-center gap-4 xl:gap-6">
              {menuItems.map((item, index) => (
                <a 
                  key={index}
                  href={item.url} 
                  onClick={(e) => handleNavClick(e, item.url)}
                  className="font-medium text-gray-700 hover:text-[#15B46A] transition-colors cursor-pointer whitespace-nowrap"
                >
                  {item.label}
                </a>
              ))}
              
              {!user ? (
                <>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="text-gray-700 hover:bg-gray-100">
                        Login
                        <ChevronDown className="ml-1 h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56">
                      {loginOptions.map((option) => (
                        <DropdownMenuItem
                          key={option.route}
                          onClick={() => window.location.href = createPageUrl(option.route)}
                          className="cursor-pointer"
                        >
                          {option.label}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button className="bg-gradient-to-r from-[#15B46A] to-[#0F9456] hover:from-[#0F9456] hover:to-[#15B46A] text-white font-semibold shadow-lg rounded-full px-4 xl:px-6">
                        Sign Up
                        <ChevronDown className="ml-1 h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56">
                      {signUpOptions.map((option) => (
                        <DropdownMenuItem
                          key={option.route}
                          onClick={() => window.location.href = createPageUrl(option.route)}
                          className="cursor-pointer"
                        >
                          {option.label}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </>
              ) : (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button className="bg-gradient-to-r from-[#15B46A] to-[#0F9456] hover:from-[#0F9456] hover:to-[#15B46A] text-white font-semibold shadow-lg rounded-full px-4 xl:px-6">
                      {user.full_name || user.email}
                      <ChevronDown className="ml-1 h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuItem
                      onClick={handleDashboard}
                      className="cursor-pointer"
                    >
                      Go to Dashboard
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={handleLogout}
                      className="cursor-pointer text-red-600"
                    >
                      <LogOut className="w-4 h-4 mr-2" />
                      Logout
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>

            {/* BOTÓN HAMBURGUESA - Derecha (SIEMPRE visible en mobile) */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors z-[10000]"
              style={{ 
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '40px',
                height: '40px',
                flexShrink: 0
              }}
              aria-label="Menu"
            >
              {mobileMenuOpen ? (
                <X className="h-6 w-6 text-gray-700" />
              ) : (
                <Menu className="h-6 w-6 text-gray-700" />
              )}
            </button>

          </div>
        </div>
      </header>

      {/* MENÚ MOBILE - Slide from right */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/50 z-[9998] lg:hidden"
              style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0 }}
            />

            {/* Panel */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.3 }}
              className="fixed top-0 right-0 bottom-0 w-[85%] sm:w-80 bg-white shadow-2xl z-[9999] overflow-y-auto"
              style={{ position: 'fixed', height: '100vh' }}
            >
              <div className="p-6">
                {/* Close button */}
                <div className="flex justify-between items-center mb-6 pb-4 border-b">
                  <span className="text-lg font-bold text-gray-900">Menu</span>
                  <button
                    onClick={() => setMobileMenuOpen(false)}
                    className="p-2 rounded-lg hover:bg-gray-100"
                  >
                    <X className="h-6 w-6 text-gray-700" />
                  </button>
                </div>

                {/* Menu Items */}
                <div className="space-y-2">
                  {menuItems.map((item, index) => (
                    <a 
                      key={index}
                      href={item.url} 
                      onClick={(e) => handleNavClick(e, item.url)}
                      className="block text-gray-700 hover:text-[#15B46A] hover:bg-gray-50 font-medium py-3 px-4 rounded-lg transition-colors"
                    >
                      {item.label}
                    </a>
                  ))}
                </div>

                {!user ? (
                  <>
                    {/* Login Options */}
                    <div className="mt-6 pt-6 border-t">
                      <p className="text-xs font-semibold text-gray-500 mb-3 uppercase px-4">Login As</p>
                      <div className="space-y-2">
                        {loginOptions.map((option) => (
                          <button
                            key={option.route}
                            onClick={() => {
                              setMobileMenuOpen(false);
                              window.location.href = createPageUrl(option.route);
                            }}
                            className="w-full text-left text-gray-700 hover:bg-gray-50 py-3 px-4 rounded-lg transition-colors"
                          >
                            {option.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Sign Up Options */}
                    <div className="mt-6 pt-6 border-t">
                      <p className="text-xs font-semibold text-gray-500 mb-3 uppercase px-4">Sign Up As</p>
                      <div className="space-y-2">
                        {signUpOptions.map((option) => (
                          <button
                            key={option.route}
                            onClick={() => {
                              setMobileMenuOpen(false);
                              window.location.href = createPageUrl(option.route);
                            }}
                            className="w-full bg-gradient-to-r from-[#15B46A] to-[#0F9456] text-white py-3 px-4 rounded-lg font-semibold hover:shadow-lg transition-all"
                          >
                            {option.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="mt-6 pt-6 border-t">
                    <p className="text-sm font-semibold text-gray-900 mb-3 px-4">{user.full_name || user.email}</p>
                    <button
                      onClick={() => { setMobileMenuOpen(false); handleDashboard(); }}
                      className="w-full bg-gradient-to-r from-[#15B46A] to-[#0F9456] text-white py-3 px-4 rounded-lg font-semibold mb-2 hover:shadow-lg transition-all"
                    >
                      Go to Dashboard
                    </button>
                    <button
                      onClick={() => { setMobileMenuOpen(false); handleLogout(); }}
                      className="w-full border-2 border-red-600 text-red-600 py-3 px-4 rounded-lg font-semibold flex items-center justify-center gap-2 hover:bg-red-50 transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}