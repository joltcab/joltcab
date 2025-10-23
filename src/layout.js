import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Car, Users, Briefcase, Hotel, Radio, Menu, X,
  ChevronDown, LogIn, UserPlus, Facebook, Twitter, 
  Linkedin, Instagram, Mail, Phone
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function Layout({ children, currentPageName }) {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  
  // Páginas de admin que NO necesitan layout
  const adminPages = ["AdminPanel"];
  
  // Si es página de admin, no aplicar layout
  if (adminPages.includes(currentPageName)) {
    return <>{children}</>;
  }

  const scrollToSection = (id) => {
    // Si estamos en Home, hacer scroll
    if (currentPageName === "Home") {
      const element = document.getElementById(id);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    } else {
      // Si no estamos en Home, ir a Home y luego hacer scroll
      window.location.href = `${createPageUrl("Home")}#${id}`;
    }
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Header */}
      <header className="bg-gradient-to-r from-[#15B46A] to-[#0F9456] shadow-lg sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <Link to={createPageUrl("Home")} className="flex items-center gap-3">
              <img
                src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68f7eae9d9887c2ac98e6d49/870b77da8_LogoAppjolt26.png"
                alt="JoltCab"
                className="h-14 w-14 rounded-xl shadow-lg bg-white p-1"
              />
              <div>
                <h1 className="text-2xl font-bold text-white">JoltCab</h1>
                <p className="text-xs text-white/90 font-semibold">Your Ride, Your Price</p>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-6">
              <button onClick={() => scrollToSection('features')} className="text-white/90 hover:text-white font-medium transition-colors">
                Features
              </button>
              <button onClick={() => scrollToSection('passengers')} className="text-white/90 hover:text-white font-medium transition-colors">
                Passengers
              </button>
              <button onClick={() => scrollToSection('drivers')} className="text-white/90 hover:text-white font-medium transition-colors">
                Drivers
              </button>
              <button onClick={() => scrollToSection('business')} className="text-white/90 hover:text-white font-medium transition-colors">
                Business
              </button>
              <Link to={createPageUrl("Blog")} className="text-white/90 hover:text-white font-medium transition-colors">
                Blog
              </Link>
              
              {/* Sign In Button */}
              <Button
                variant="outline"
                size="sm"
                className="bg-white/10 border-white/30 text-white hover:bg-white hover:text-[#15B46A] backdrop-blur-sm"
                onClick={() => window.location.href = createPageUrl("PassengerAuth")}
              >
                <LogIn className="w-4 h-4 mr-2" />
                Sign In
              </Button>

              {/* Sign Up Dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    size="sm"
                    className="bg-white text-[#15B46A] hover:bg-white/90 shadow-lg font-semibold"
                  >
                    <UserPlus className="w-4 h-4 mr-2" />
                    Sign Up
                    <ChevronDown className="w-4 h-4 ml-2" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuItem onClick={() => window.location.href = createPageUrl("PassengerAuth")}>
                    <Users className="w-4 h-4 mr-2 text-blue-600" />
                    <div>
                      <p className="font-semibold">Sign Up as Passenger</p>
                      <p className="text-xs text-gray-500">Book rides instantly</p>
                    </div>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => window.location.href = createPageUrl("DriverRegister")}>
                    <Car className="w-4 h-4 mr-2 text-green-600" />
                    <div>
                      <p className="font-semibold">Sign Up as Driver</p>
                      <p className="text-xs text-gray-500">Start earning today</p>
                    </div>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => window.location.href = createPageUrl("CorporateRegister")}>
                    <Briefcase className="w-4 h-4 mr-2 text-purple-600" />
                    <div>
                      <p className="font-semibold">Corporate Account</p>
                      <p className="text-xs text-gray-500">Manage team transport</p>
                    </div>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => window.location.href = createPageUrl("HotelRegister")}>
                    <Hotel className="w-4 h-4 mr-2 text-orange-600" />
                    <div>
                      <p className="font-semibold">Hotel Partner</p>
                      <p className="text-xs text-gray-500">Guest transportation</p>
                    </div>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => window.location.href = createPageUrl("DispatcherRegister")}>
                    <Radio className="w-4 h-4 mr-2 text-indigo-600" />
                    <div>
                      <p className="font-semibold">Dispatcher</p>
                      <p className="text-xs text-gray-500">Coordinate rides</p>
                    </div>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </nav>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-lg hover:bg-white/10 transition-colors text-white"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

          {/* Mobile Menu */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="lg:hidden mt-4 pb-4 space-y-3"
              >
                <button onClick={() => scrollToSection('features')} className="block w-full text-left px-4 py-2 text-white/90 hover:bg-white/10 rounded-lg">
                  Features
                </button>
                <button onClick={() => scrollToSection('passengers')} className="block w-full text-left px-4 py-2 text-white/90 hover:bg-white/10 rounded-lg">
                  Passengers
                </button>
                <button onClick={() => scrollToSection('drivers')} className="block w-full text-left px-4 py-2 text-white/90 hover:bg-white/10 rounded-lg">
                  Drivers
                </button>
                <button onClick={() => scrollToSection('business')} className="block w-full text-left px-4 py-2 text-white/90 hover:bg-white/10 rounded-lg">
                  Business
                </button>
                <Link to={createPageUrl("Blog")} className="block w-full text-left px-4 py-2 text-white/90 hover:bg-white/10 rounded-lg">
                  Blog
                </Link>

                <div className="pt-4 border-t border-white/20 space-y-2">
                  <Button
                    className="w-full bg-white/10 border border-white/30 text-white hover:bg-white hover:text-[#15B46A]"
                    onClick={() => window.location.href = createPageUrl("PassengerAuth")}
                  >
                    <LogIn className="w-4 h-4 mr-2" />
                    Sign In
                  </Button>

                  <div className="space-y-2">
                    <p className="text-white/70 text-sm font-semibold px-2">Sign Up As:</p>
                    <Button
                      variant="outline"
                      className="w-full bg-white text-[#15B46A] hover:bg-white/90 justify-start"
                      onClick={() => window.location.href = createPageUrl("PassengerAuth")}
                    >
                      <Users className="w-4 h-4 mr-2" />
                      Passenger
                    </Button>
                    <Button
                      variant="outline"
                      className="w-full bg-white text-[#15B46A] hover:bg-white/90 justify-start"
                      onClick={() => window.location.href = createPageUrl("DriverRegister")}
                    >
                      <Car className="w-4 h-4 mr-2" />
                      Driver
                    </Button>
                    <Button
                      variant="outline"
                      className="w-full bg-white text-[#15B46A] hover:bg-white/90 justify-start"
                      onClick={() => window.location.href = createPageUrl("CorporateRegister")}
                    >
                      <Briefcase className="w-4 h-4 mr-2" />
                      Corporate
                    </Button>
                    <Button
                      variant="outline"
                      className="w-full bg-white text-[#15B46A] hover:bg-white/90 justify-start"
                      onClick={() => window.location.href = createPageUrl("HotelRegister")}
                    >
                      <Hotel className="w-4 h-4 mr-2" />
                      Hotel
                    </Button>
                    <Button
                      variant="outline"
                      className="w-full bg-white text-[#15B46A] hover:bg-white/90 justify-start"
                      onClick={() => window.location.href = createPageUrl("DispatcherRegister")}
                    >
                      <Radio className="w-4 h-4 mr-2" />
                      Dispatcher
                    </Button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-12 mb-12">
            {/* Brand Column */}
            <div className="col-span-2">
              <div className="flex items-center gap-3 mb-6">
                <img
                  src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68f7eae9d9887c2ac98e6d49/870b77da8_LogoAppjolt26.png"
                  alt="JoltCab"
                  className="h-14 w-14 rounded-lg"
                />
                <div>
                  <span className="text-2xl font-bold">JoltCab</span>
                  <p className="text-sm text-gray-400">Your ride, your price</p>
                </div>
              </div>
              <p className="text-gray-400 max-w-md mb-6 leading-relaxed">
                The revolutionary ride-hailing platform where you negotiate your own fare.
                Safe, fair, and available 24/7 in major cities.
              </p>
              <div className="flex gap-4">
                <a href="#" className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-all">
                  <Facebook className="w-5 h-5" />
                </a>
                <a href="#" className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-all">
                  <Twitter className="w-5 h-5" />
                </a>
                <a href="#" className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-all">
                  <Instagram className="w-5 h-5" />
                </a>
                <a href="#" className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-all">
                  <Linkedin className="w-5 h-5" />
                </a>
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h4 className="font-bold text-lg mb-6">Quick Links</h4>
              <ul className="space-y-3">
                <li><button onClick={() => scrollToSection('features')} className="text-gray-400 hover:text-white transition-colors">Features</button></li>
                <li><button onClick={() => scrollToSection('passengers')} className="text-gray-400 hover:text-white transition-colors">For Passengers</button></li>
                <li><Link to={createPageUrl("DriverRegister")} className="text-gray-400 hover:text-white transition-colors">Become a Driver</Link></li>
                <li><Link to={createPageUrl("Blog")} className="text-gray-400 hover:text-white transition-colors">Blog</Link></li>
                <li><button onClick={() => scrollToSection('business')} className="text-gray-400 hover:text-white transition-colors">Business Solutions</button></li>
              </ul>
            </div>

            {/* Contact */}
            <div>
              <h4 className="font-bold text-lg mb-6">Contact</h4>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-[#15B46A] mt-1" />
                  <div>
                    <p className="text-sm text-gray-400">WhatsApp</p>
                    <p className="text-white">+1 470 748 4747</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="w-5 h-5 text-[#15B46A] mt-1" />
                  <div>
                    <p className="text-sm text-gray-400">Email</p>
                    <p className="text-white">info@joltcab.com</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-gray-800 pt-8">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
              <p className="text-gray-400 text-sm text-center md:text-left">
                © 2024 JoltCab. All rights reserved.
              </p>
              <div className="flex gap-6 text-sm">
                <a href="#" className="text-gray-400 hover:text-white transition-colors">Privacy Policy</a>
                <a href="#" className="text-gray-400 hover:text-white transition-colors">Terms of Service</a>
                <a href="#" className="text-gray-400 hover:text-white transition-colors">Cookie Policy</a>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}