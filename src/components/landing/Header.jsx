import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Menu, X, Download, MessageCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function Header() {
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
    { label: "Usuarios", id: "usuarios" },
    { label: "Conductores", id: "conductores" },
    { label: "Empresas", id: "empresas" },
    { label: "Hoteles", id: "hoteles" },
    { label: "Dispatcher", id: "dispatcher" },
    { label: "Soporte", id: "soporte" },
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
          <div className="flex items-center gap-2">
            <div className="w-12 h-12 bg-gradient-to-br from-[#15B46A] to-[#0F9456] rounded-2xl flex items-center justify-center shadow-lg">
              <span className="text-white font-bold text-xl">J</span>
            </div>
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
            <Button
              variant="outline"
              className="rounded-full border-2 border-[#15B46A] text-[#15B46A] hover:bg-[#15B46A] hover:text-white transition-all"
              onClick={() => window.open("#", "_blank")}
            >
              <Download className="w-4 h-4 mr-2" />
              Descargar App
            </Button>
            <Button
              className="rounded-full bg-[#15B46A] hover:bg-[#0F9456] text-white shadow-lg shadow-green-500/30"
              onClick={() => window.open("https://wa.me/XXXXXXXXXXX", "_blank")}
            >
              <MessageCircle className="w-4 h-4 mr-2" />
              Pedir por WhatsApp
            </Button>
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
              <div className="pt-4 space-y-3">
                <Button
                  variant="outline"
                  className="w-full rounded-full border-2 border-[#15B46A] text-[#15B46A]"
                  onClick={() => window.open("#", "_blank")}
                >
                  <Download className="w-4 h-4 mr-2" />
                  Descargar App
                </Button>
                <Button
                  className="w-full rounded-full bg-[#15B46A] hover:bg-[#0F9456] text-white"
                  onClick={() => window.open("https://wa.me/XXXXXXXXXXX", "_blank")}
                >
                  <MessageCircle className="w-4 h-4 mr-2" />
                  Pedir por WhatsApp
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}