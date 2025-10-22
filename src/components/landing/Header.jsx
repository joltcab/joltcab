import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Menu, X, Download, MessageCircle, Globe, User, UserPlus, Car, Briefcase, Hotel, Radio } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { languages } from "../languages";
import { createPageUrl } from "@/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";

export default function Header({ language, setLanguage, t }) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToSection = (id) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
      setIsMobileMenuOpen(false);
    }
  };

  const menuItems = [
    { label: t.menu.passengers, id: "passengers" },
    { label: t.menu.support, id: "support" },
  ];

  const signUpOptions = [
    { 
      label: "Driver", 
      icon: Car, 
      page: "DriverRegister",
      description: "Start earning as a driver"
    },
    { 
      label: "Corporate", 
      icon: Briefcase, 
      page: "CorporateRegister",
      description: "Business transportation solutions"
    },
    { 
      label: "Hotel", 
      icon: Hotel, 
      page: "HotelRegister",
      description: "Partner with your hotel"
    },
    { 
      label: "Dispatcher", 
      icon: Radio, 
      page: "DispatcherRegister",
      description: "Manage rides efficiently"
    },
  ];

  return (
    <motion.header
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5 }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled ? "bg-white shadow-lg" : "bg-white/95 backdrop-blur-sm"
      }`}
    >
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
          <nav className="hidden lg:flex items-center gap-8">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => scrollToSection(item.id)}
                className="text-gray-700 hover:text-[#15B46A] transition-colors font-medium"
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Desktop CTAs */}
          <div className="hidden lg:flex items-center gap-3">
            {/* Language Switcher */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-full">
                  <Globe className="w-5 h-5 text-gray-700" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {Object.values(languages).map((lang) => (
                  <DropdownMenuItem
                    key={lang.code}
                    onClick={() => setLanguage(lang.code)}
                    className={language === lang.code ? "bg-gray-100" : ""}
                  >
                    <span className="mr-2">{lang.flag}</span>
                    {lang.name}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            <Button
              variant="outline"
              className="rounded-full border-2 border-[#15B46A] text-[#15B46A] hover:bg-[#15B46A] hover:text-white transition-all"
              onClick={() => window.open("#", "_blank")}
            >
              <Download className="w-4 h-4 mr-2" />
              {t.cta.downloadApp}
            </Button>

            <Button
              className="rounded-full bg-gray-100 hover:bg-gray-200 text-gray-900 transition-all"
              onClick={() => window.open("https://wa.me/14707484747?text=Hello%20JoltCab,%20I%20need%20a%20ride", "_blank")}
            >
              <MessageCircle className="w-4 h-4 mr-2" />
              {t.cta.requestWhatsApp}
            </Button>

            {/* Login Button */}
            <Button
              variant="outline"
              className="rounded-full border-2 border-gray-300 text-gray-900 hover:bg-gray-100 transition-all"
              onClick={() => window.location.href = createPageUrl("UserDashboard")}
            >
              <User className="w-4 h-4 mr-2" />
              Login
            </Button>

            {/* Sign Up Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button className="rounded-full bg-[#15B46A] hover:bg-[#0F9456] text-white shadow-lg shadow-green-500/30 transition-all">
                  <UserPlus className="w-4 h-4 mr-2" />
                  Sign Up
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64">
                <div className="px-2 py-1.5">
                  <p className="text-sm font-semibold text-gray-900">Join as:</p>
                </div>
                <DropdownMenuSeparator />
                {signUpOptions.map((option) => {
                  const Icon = option.icon;
                  return (
                    <DropdownMenuItem
                      key={option.page}
                      onClick={() => window.location.href = createPageUrl(option.page)}
                      className="cursor-pointer py-3"
                    >
                      <div className="flex items-start gap-3 w-full">
                        <div className="w-10 h-10 bg-[#15B46A]/10 rounded-lg flex items-center justify-center flex-shrink-0">
                          <Icon className="w-5 h-5 text-[#15B46A]" />
                        </div>
                        <div className="flex-1">
                          <p className="font-semibold text-gray-900">{option.label}</p>
                          <p className="text-xs text-gray-500">{option.description}</p>
                        </div>
                      </div>
                    </DropdownMenuItem>
                  );
                })}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="lg:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            {isMobileMenuOpen ? (
              <X className="w-6 h-6 text-gray-900" />
            ) : (
              <Menu className="w-6 h-6 text-gray-900" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden bg-white border-t border-gray-200"
          >
            <div className="px-4 py-6 space-y-4">
              {menuItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => scrollToSection(item.id)}
                  className="block w-full text-left py-3 text-gray-700 hover:text-[#15B46A] transition-colors font-medium"
                >
                  {item.label}
                </button>
              ))}
              
              {/* Language selector for mobile */}
              <div className="pt-4 border-t border-gray-200">
                <p className="text-sm text-gray-500 mb-2">Language</p>
                <div className="flex gap-2 flex-wrap">
                  {Object.values(languages).map((lang) => (
                    <button
                      key={lang.code}
                      onClick={() => setLanguage(lang.code)}
                      className={`px-3 py-2 rounded-lg transition-colors ${
                        language === lang.code
                          ? "bg-[#15B46A] text-white"
                          : "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {lang.flag} {lang.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-4 space-y-3">
                <Button
                  variant="outline"
                  className="w-full rounded-full border-2 border-[#15B46A] text-[#15B46A]"
                  onClick={() => window.open("#", "_blank")}
                >
                  <Download className="w-4 h-4 mr-2" />
                  {t.cta.downloadApp}
                </Button>
                <Button
                  className="w-full rounded-full bg-gray-100 hover:bg-gray-200 text-gray-900"
                  onClick={() => window.open("https://wa.me/14707484747?text=Hello%20JoltCab,%20I%20need%20a%20ride", "_blank")}
                >
                  <MessageCircle className="w-4 h-4 mr-2" />
                  {t.cta.requestWhatsApp}
                </Button>

                {/* Mobile Login */}
                <Button
                  variant="outline"
                  className="w-full rounded-full border-2 border-gray-300 text-gray-900"
                  onClick={() => window.location.href = createPageUrl("UserDashboard")}
                >
                  <User className="w-4 h-4 mr-2" />
                  Login
                </Button>

                {/* Mobile Sign Up Options */}
                <div className="pt-4 border-t border-gray-200">
                  <p className="text-sm font-semibold text-gray-900 mb-3">Sign Up as:</p>
                  <div className="space-y-2">
                    {signUpOptions.map((option) => {
                      const Icon = option.icon;
                      return (
                        <button
                          key={option.page}
                          onClick={() => window.location.href = createPageUrl(option.page)}
                          className="w-full flex items-center gap-3 p-3 rounded-xl bg-gray-50 hover:bg-[#15B46A]/10 transition-colors"
                        >
                          <div className="w-10 h-10 bg-[#15B46A]/10 rounded-lg flex items-center justify-center">
                            <Icon className="w-5 h-5 text-[#15B46A]" />
                          </div>
                          <div className="text-left">
                            <p className="font-semibold text-gray-900">{option.label}</p>
                            <p className="text-xs text-gray-500">{option.description}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}