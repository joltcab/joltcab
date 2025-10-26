
import React, { useState, useEffect } from "react";
import { Menu, ChevronDown, LogOut } from "lucide-react";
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

  // Smooth scroll handler for internal links
  const handleNavClick = (e, url) => {
    if (url.startsWith('#')) {
      e.preventDefault();
      const element = document.querySelector(url);
      if (element) {
        const headerOffset = 80; // Height of fixed header
        const elementPosition = element.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth'
        });
        setMobileMenuOpen(false);
      }
    } else {
      // For external links or full page navigations, close mobile menu and let default behavior take over
      setMobileMenuOpen(false);
    }
  };

  const loginOptions = [
    { label: "Passenger Login", role: "user", route: "PassengerAuth" },
    { label: "Driver Login", role: "driver", route: "DriverRegister" },
    { label: "Corporate Login", role: "corporate", route: "CorporateRegister" },
    { label: "Hotel Login", role: "hotel", route: "HotelRegister" },
  ];

  const signUpOptions = [
    { label: "Sign Up as Passenger", route: "PassengerAuth" },
    { label: "Sign Up as Driver", route: "DriverRegister" },
    { label: "Sign Up as Corporate", route: "CorporateRegister" },
    { label: "Sign Up as Hotel", route: "HotelRegister" },
  ];

  // Default menu items if none configured
  const defaultMenuItems = [
    { label: "Services", url: "#services" },
    { label: "How It Works", url: "#how-it-works" },
    { label: "Coverage", url: "#coverage" },
    { label: "Blog", url: createPageUrl("Blog") }
  ];

  const menuItems = header.menu_items?.length > 0 ? header.menu_items : defaultMenuItems;

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      isScrolled ? 'bg-white/95 backdrop-blur-md shadow-lg' : 'bg-white/95 backdrop-blur-md shadow-md'
    }`}>
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => window.location.href = createPageUrl("Home")}>
            <img
              src={header.logo_url}
              alt={header.site_name}
              className="h-12 w-12 rounded-xl shadow-md"
            />
            <span className="text-2xl font-bold text-gray-900">
              {header.site_name}
            </span>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-6">
            {menuItems.map((item, index) => (
              <a 
                key={index}
                href={item.url} 
                onClick={(e) => handleNavClick(e, item.url)}
                className="font-medium text-gray-700 hover:text-[#15B46A] transition-colors cursor-pointer"
              >
                {item.label}
              </a>
            ))}
            
            {!user ? (
              <>
                {/* Login Dropdown */}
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

                {/* Sign Up Dropdown */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button className="bg-gradient-to-r from-[#15B46A] to-[#0F9456] hover:from-[#0F9456] hover:to-[#15B46A] text-white font-semibold shadow-lg rounded-full px-6">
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
                  <Button className="bg-gradient-to-r from-[#15B46A] to-[#0F9456] hover:from-[#0F9456] hover:to-[#15B46A] text-white font-semibold shadow-lg rounded-full px-6">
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

          {/* Mobile menu button */}
          <div className="md:hidden">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-gray-700"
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
                {menuItems.map((item, index) => (
                  <a 
                    key={index}
                    href={item.url} 
                    onClick={(e) => handleNavClick(e, item.url)}
                    className="text-gray-700 hover:text-[#15B46A] font-medium py-2 cursor-pointer"
                  >
                    {item.label}
                  </a>
                ))}

                {!user ? (
                  <>
                    <div className="pt-4 border-t border-gray-200">
                      <p className="text-xs font-semibold text-gray-500 mb-2 uppercase">Login As</p>
                      {loginOptions.map((option) => (
                        <Button
                          key={option.route}
                          variant="ghost"
                          className="w-full justify-start mb-2"
                          onClick={() => {
                            setMobileMenuOpen(false);
                            window.location.href = createPageUrl(option.route);
                          }}
                        >
                          {option.label}
                        </Button>
                      ))}
                    </div>

                    <div className="pt-4 border-t border-gray-200">
                      <p className="text-xs font-semibold text-gray-500 mb-2 uppercase">Sign Up As</p>
                      {signUpOptions.map((option) => (
                        <Button
                          key={option.route}
                          variant="outline"
                          className="w-full justify-start mb-2"
                          onClick={() => {
                            setMobileMenuOpen(false);
                            window.location.href = createPageUrl(option.route);
                          }}
                        >
                          {option.label}
                        </Button>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="pt-4 border-t border-gray-200">
                    <p className="text-sm font-semibold text-gray-900 mb-3">{user.full_name || user.email}</p>
                    <Button
                      className="w-full bg-gradient-to-r from-[#15B46A] to-[#0F9456] text-white mb-2"
                      onClick={() => { setMobileMenuOpen(false); handleDashboard(); }}
                    >
                      Go to Dashboard
                    </Button>
                    <Button
                      variant="outline"
                      className="w-full text-red-600 border-red-600"
                      onClick={() => { setMobileMenuOpen(false); handleLogout(); }}
                    >
                      <LogOut className="w-4 h-4 mr-2" />
                      Logout
                    </Button>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </header>
  );
}
