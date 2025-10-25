import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Car, DollarSign, Shield, Star, Clock, Users,
  MessageCircle, Download, Menu, X, ChevronRight
} from "lucide-react";
import { motion } from "framer-motion";
import { createPageUrl } from "@/utils";

export default function Home() {
  const [user, setUser] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);
    } catch (error) {
      // User not logged in
    }
  };

  const handleGetStarted = () => {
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
    } else {
      window.location.href = createPageUrl("Register");
    }
  };

  const handleLogin = () => {
    base44.auth.redirectToLogin(createPageUrl("Home"));
  };

  return (
    <div className="min-h-screen bg-white">
      
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 bg-white/95 backdrop-blur-md shadow-md z-50">
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            
            {/* Logo */}
            <div className="flex items-center gap-3 cursor-pointer" onClick={() => window.location.href = createPageUrl("Home")}>
              <img
                src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68f7eae9d9887c2ac98e6d49/870b77da8_LogoAppjolt26.png"
                alt="JoltCab"
                className="h-12 w-12 rounded-xl shadow-md"
              />
              <span className="text-2xl font-bold text-gray-900">JoltCab</span>
            </div>

            {/* Desktop Menu */}
            <div className="hidden md:flex items-center gap-8">
              <a href="#features" className="font-medium text-gray-900 hover:text-[#15B46A] transition-colors">
                Features
              </a>
              <a href="#passengers" className="font-medium text-gray-900 hover:text-[#15B46A] transition-colors">
                Passengers
              </a>
              <a href="#drivers" className="font-medium text-gray-900 hover:text-[#15B46A] transition-colors">
                Drivers
              </a>
              <a href="#business" className="font-medium text-gray-900 hover:text-[#15B46A] transition-colors">
                Business
              </a>
              <a href="/blog" className="font-medium text-gray-900 hover:text-[#15B46A] transition-colors">
                Blog
              </a>

              <div className="flex items-center gap-3">
                {!user && (
                  <Button
                    variant="ghost"
                    className="text-gray-900 hover:bg-gray-100"
                    onClick={handleLogin}
                  >
                    Sign In
                  </Button>
                )}
                <Button
                  className="bg-gradient-to-r from-[#15B46A] to-[#0F9456] hover:from-[#0F9456] hover:to-[#15B46A] text-white font-semibold shadow-lg rounded-full px-6"
                  onClick={handleGetStarted}
                >
                  {user ? 'Go to Dashboard' : 'Sign Up'}
                </Button>
              </div>
            </div>

            {/* Mobile Menu Button */}
            <div className="md:hidden">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </Button>
            </div>
          </div>

          {/* Mobile Menu */}
          {mobileMenuOpen && (
            <div className="md:hidden bg-white rounded-2xl shadow-2xl p-6 mt-4 mb-4">
              <div className="flex flex-col gap-4">
                <a href="#features" className="text-gray-900 hover:text-[#15B46A] font-medium py-2" onClick={() => setMobileMenuOpen(false)}>
                  Features
                </a>
                <a href="#passengers" className="text-gray-900 hover:text-[#15B46A] font-medium py-2" onClick={() => setMobileMenuOpen(false)}>
                  Passengers
                </a>
                <a href="#drivers" className="text-gray-900 hover:text-[#15B46A] font-medium py-2" onClick={() => setMobileMenuOpen(false)}>
                  Drivers
                </a>
                <a href="#business" className="text-gray-900 hover:text-[#15B46A] font-medium py-2" onClick={() => setMobileMenuOpen(false)}>
                  Business
                </a>
                <a href="/blog" className="text-gray-900 hover:text-[#15B46A] font-medium py-2" onClick={() => setMobileMenuOpen(false)}>
                  Blog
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
                    onClick={() => { setMobileMenuOpen(false); handleGetStarted(); }}
                  >
                    {user ? 'Go to Dashboard' : 'Sign Up'}
                  </Button>
                </div>
              </div>
            </div>
          )}
        </nav>
      </header>

      {/* Hero Section */}
      <section className="pt-32 pb-20 lg:pt-40 lg:pb-32 bg-gradient-to-br from-gray-50 via-white to-green-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            
            {/* Left Column */}
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              className="text-center lg:text-left"
            >
              <div className="inline-block mb-6">
                <span className="bg-[#15B46A]/10 text-[#15B46A] px-6 py-2 rounded-full text-sm font-semibold">
                  🚀 Revolutionary Ride-Hailing Platform
                </span>
              </div>

              <h1 className="text-5xl lg:text-6xl xl:text-7xl font-bold text-gray-900 mb-6 leading-tight">
                Your Ride, <span className="text-[#15B46A]">Your Price</span>
              </h1>

              <p className="text-xl lg:text-2xl text-gray-600 mb-10 leading-relaxed">
                Request a taxi, <span className="font-semibold text-gray-900">negotiate your fare</span>, and travel safely with JoltCab. The smartest way to get around town.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start mb-10">
                <Button
                  size="lg"
                  className="rounded-full bg-[#15B46A] hover:bg-[#0F9456] text-white px-8 py-6 text-lg shadow-xl shadow-green-500/30 hover:shadow-2xl hover:shadow-green-500/40 transition-all"
                  onClick={() => window.open("https://wa.me/14707484747?text=Hello%20JoltCab,%20I%20need%20a%20ride", "_blank")}
                >
                  <MessageCircle className="w-5 h-5 mr-2" />
                  Book Ride Now
                </Button>

                <Button
                  size="lg"
                  variant="outline"
                  className="rounded-full border-2 border-gray-900 text-gray-900 hover:bg-gray-900 hover:text-white px-8 py-6 text-lg transition-all"
                >
                  <Download className="w-5 h-5 mr-2" />
                  Download App
                </Button>
              </div>

              {/* Features */}
              <div className="flex items-center gap-8 justify-center lg:justify-start text-sm text-gray-600">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-[#15B46A] rounded-full"></div>
                  <span>100% Safe</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-[#15B46A] rounded-full"></div>
                  <span>Fair Prices</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-[#15B46A] rounded-full"></div>
                  <span>24/7 Available</span>
                </div>
              </div>
            </motion.div>

            {/* Right Column */}
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              className="relative hidden lg:block"
            >
              <div className="w-full h-[600px] bg-gradient-to-br from-[#15B46A]/20 to-[#15B46A]/5 rounded-3xl flex items-center justify-center shadow-2xl">
                <span className="text-9xl">🚖</span>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="text-4xl font-bold text-[#15B46A] mb-2">1,000+</div>
              <div className="text-gray-600">Active Drivers</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-[#15B46A] mb-2">10,000+</div>
              <div className="text-gray-600">Happy Users</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-[#15B46A] mb-2">50,000+</div>
              <div className="text-gray-600">Rides Completed</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-[#15B46A] mb-2">5+</div>
              <div className="text-gray-600">Cities Covered</div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="features" className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-4">How It Works</h2>
            <p className="text-xl text-gray-600">Get Started in 3 Simple Steps</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: "📱",
                step: "1. Request",
                desc: "Request a ride via WhatsApp or our mobile app. Enter your pickup and destination."
              },
              {
                icon: "💰",
                step: "2. Negotiate",
                desc: "Set your price and let drivers respond. Accept the best offer that works for you."
              },
              {
                icon: "🚗",
                step: "3. Travel",
                desc: "Track your driver in real-time and enjoy a safe, comfortable ride to your destination."
              }
            ].map((item, i) => (
              <Card key={i} className="bg-white hover:shadow-xl transition-shadow">
                <CardContent className="p-8 text-center">
                  <div className="text-6xl mb-4">{item.icon}</div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-3">{item.step}</h3>
                  <p className="text-gray-600">{item.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <img
                  src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68f7eae9d9887c2ac98e6d49/870b77da8_LogoAppjolt26.png"
                  alt="JoltCab"
                  className="h-10 w-10 rounded-lg"
                />
                <span className="text-xl font-bold">JoltCab</span>
              </div>
              <p className="text-gray-400">Your ride, your price. The revolutionary ride-hailing platform.</p>
            </div>

            <div>
              <h3 className="font-bold mb-4">Quick Links</h3>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#features" className="hover:text-white">Features</a></li>
                <li><a href="#passengers" className="hover:text-white">For Passengers</a></li>
                <li><a href="#drivers" className="hover:text-white">Become a Driver</a></li>
                <li><a href="/blog" className="hover:text-white">Blog</a></li>
              </ul>
            </div>

            <div>
              <h3 className="font-bold mb-4">Business Solutions</h3>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-white">Corporate</a></li>
                <li><a href="#" className="hover:text-white">Hotels</a></li>
                <li><a href="#" className="hover:text-white">Dispatchers</a></li>
                <li><a href="/businessplan" className="hover:text-white">Business Plan</a></li>
              </ul>
            </div>

            <div>
              <h3 className="font-bold mb-4">Contact</h3>
              <ul className="space-y-2 text-gray-400">
                <li>📧 WhatsApp</li>
                <li>+1 470 748 4747</li>
                <li>📧 Email</li>
                <li>info@joltcab.com</li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 pt-8 text-center text-gray-400">
            <p>© 2024 JoltCab. All rights reserved.</p>
            <div className="flex justify-center gap-6 mt-4">
              <a href="#" className="hover:text-white">Privacy Policy</a>
              <a href="#" className="hover:text-white">Terms of Service</a>
              <a href="#" className="hover:text-white">Cookie Policy</a>
            </div>
          </div>
        </div>
      </footer>

    </div>
  );
}