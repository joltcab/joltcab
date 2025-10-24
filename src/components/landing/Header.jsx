import React, { useState, useEffect } from "react";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { createPageUrl } from "@/utils";
import { base44 } from "@/api/base44Client";

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [user, setUser] = useState(null);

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

  const handleAuthAction = () => {
    if (user) {
      // Redirect to dashboard based on role
      const dashboards = {
        user: "UserDashboard",
        driver: "DriverDashboard",
        corporate: "CorporateDashboard",
        hotel: "HotelDashboard",
        dispatcher: "DispatcherDashboard",
        admin: "AdminPanel"
      };
      window.location.href = createPageUrl(dashboards[user.role] || "UserDashboard");
    } else {
      // Go to register page to choose user type
      window.location.href = createPageUrl("Register");
    }
  };

  const handleLogin = () => {
    // Use Base44's integrated login - redirect back to home after login
    base44.auth.redirectToLogin(createPageUrl("Home"));
  };

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      isScrolled ? 'bg-white/95 backdrop-blur-md shadow-lg' : 'bg-transparent'
    }`}>
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => window.location.href = createPageUrl("Home")}>
            <img
              src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68f7eae9d9887c2ac98e6d49/870b77da8_LogoAppjolt26.png"
              alt="JoltCab"
              className="h-12 w-12 rounded-xl shadow-md"
            />
            <span className={`text-2xl font-bold ${isScrolled ? 'text-gray-900' : 'text-white'}`}>
              JoltCab
            </span>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            <a href="#services" className={`font-medium hover:text-[#15B46A] transition-colors ${
              isScrolled ? 'text-gray-700' : 'text-white'
            }`}>
              Services
            </a>
            <a href="#how-it-works" className={`font-medium hover:text-[#15B46A] transition-colors ${
              isScrolled ? 'text-gray-700' : 'text-white'
            }`}>
              How It Works
            </a>
            <a href="#coverage" className={`font-medium hover:text-[#15B46A] transition-colors ${
              isScrolled ? 'text-gray-700' : 'text-white'
            }`}>
              Coverage
            </a>
            
            <div className="flex items-center gap-3">
              {!user && (
                <Button
                  variant="ghost"
                  className={isScrolled ? 'text-gray-700 hover:bg-gray-100' : 'text-white hover:bg-white/10'}
                  onClick={handleLogin}
                >
                  Sign In
                </Button>
              )}
              <Button
                className="bg-gradient-to-r from-[#15B46A] to-[#0F9456] hover:from-[#0F9456] hover:to-[#15B46A] text-white font-semibold shadow-lg rounded-full px-6 py-3"
                onClick={handleAuthAction}
              >
                {user ? 'Go to Dashboard' : 'Get Started'}
              </Button>
            </div>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={isScrolled ? 'text-gray-700' : 'text-white'}
            >
              <Menu className="h-6 w-6" />
            </Button>
          </div>
        </div>

        {/* Mobile Navigation */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -20, height: 0 }}
              animate={{ opacity: 1, y: 0, height: "auto" }}
              exit={{ opacity: 0, y: -20, height: 0 }}
              transition={{ duration: 0.2 }}
              className="md:hidden bg-white rounded-2xl shadow-2xl p-6 mt-4 mb-4 overflow-hidden"
            >
              <div className="flex flex-col gap-4">
                <a href="#services" className="text-gray-700 hover:text-[#15B46A] font-medium py-2" onClick={() => setMobileMenuOpen(false)}>
                  Services
                </a>
                <a href="#how-it-works" className="text-gray-700 hover:text-[#15B46A] font-medium py-2" onClick={() => setMobileMenuOpen(false)}>
                  How It Works
                </a>
                <a href="#coverage" className="text-gray-700 hover:text-[#15B46A] font-medium py-2" onClick={() => setMobileMenuOpen(false)}>
                  Coverage
                </a>
                <div className="pt-4 border-t border-gray-200 space-y-3">
                  {!user && (
                    <Button
                      variant="outline"
                      className="w-full"
                      onClick={() => { setMobileMenuOpen(false); handleLogin(); }}
                    >
                      Sign In
                    </Button>
                  )}
                  <Button
                    className="w-full bg-gradient-to-r from-[#15B46A] to-[#0F9456] text-white"
                    onClick={() => { setMobileMenuOpen(false); handleAuthAction(); }}
                  >
                    {user ? 'Go to Dashboard' : 'Get Started'}
                  </Button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </header>
  );
}