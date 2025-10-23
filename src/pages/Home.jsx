
import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  MessageCircle, Download, Shield, Car, Users, Star, CheckCircle,
  TrendingUp, Calendar, Clock, MapPin, ArrowRight, Menu, X,
  Briefcase, Hotel, Radio, Facebook, Twitter, Linkedin, Instagram,
  Mail, Phone, Globe, Zap, Award, Heart, Target, DollarSign,
  ChevronDown, LogIn, UserPlus
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import RideBookingDialog from "../components/booking/RideBookingDialog"; // Added import for RideBookingDialog

export default function Home() {
  const [showAdminLink, setShowAdminLink] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [showBookingDialog, setShowBookingDialog] = useState(false); // Added state for booking dialog
  const [currentUser, setCurrentUser] = useState(null); // Added state for current user

  useEffect(() => {
    checkAdmin();
  }, []);

  const checkAdmin = async () => {
    try {
      const user = await base44.auth.me();
      setCurrentUser(user); // Set current user state
      if (user && user.role === 'admin') {
        setShowAdminLink(true);
      }
    } catch (error) {
      console.log("Not logged in");
    }
  };

  const handleBookNow = async () => {
    try {
      const user = await base44.auth.me();
      setCurrentUser(user); // Ensure current user is set if not already
      setShowBookingDialog(true);
    } catch (error) {
      // User not logged in, redirect to login
      window.location.href = createPageUrl("PassengerAuth");
    }
  };

  const scrollToSection = (id) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
      setMobileMenuOpen(false);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Admin Link */}
      {showAdminLink && (
        <motion.a
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          href={createPageUrl("AdminPanel")}
          className="fixed bottom-8 right-8 z-50 bg-red-600 text-white px-6 py-3 rounded-full shadow-2xl hover:shadow-red-500/50 transition-all flex items-center gap-2 hover:scale-110"
        >
          <Shield className="w-5 h-5" />
          Admin Panel
        </motion.a>
      )}

      {/* Header */}
      <header className="bg-gradient-to-r from-[#15B46A] to-[#0F9456] shadow-lg sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-3"
            >
              <img
                src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68f7eae9d9887c2ac98e6d49/870b77da8_LogoAppjolt26.png"
                alt="JoltCab"
                className="h-14 w-14 rounded-xl shadow-lg bg-white p-1"
              />
              <div>
                <h1 className="text-2xl font-bold text-white">JoltCab</h1>
                <p className="text-xs text-white/90 font-semibold">Your Ride, Your Price</p>
              </div>
            </motion.div>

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
              <a href={createPageUrl("Blog")} className="text-white/90 hover:text-white font-medium transition-colors">
                Blog
              </a>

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

              <Button
                size="sm"
                className="bg-yellow-400 text-gray-900 hover:bg-yellow-300 shadow-lg font-semibold"
                onClick={() => window.open("https://wa.me/14707484747?text=Hello%20JoltCab,%20I%20need%20a%20ride", "_blank")}
              >
                <MessageCircle className="w-4 h-4 mr-2" />
                Book Now
              </Button>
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
                <a href={createPageUrl("Blog")} className="block w-full text-left px-4 py-2 text-white/90 hover:bg-white/10 rounded-lg">
                  Blog
                </a>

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

                  <Button
                    className="w-full bg-yellow-400 text-gray-900 hover:bg-yellow-300"
                    onClick={() => window.open("https://wa.me/14707484747?text=Hello%20JoltCab,%20I%20need%20a%20ride", "_blank")}
                  >
                    <MessageCircle className="w-4 h-4 mr-2" />
                    Book Now via WhatsApp
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-gray-50 via-white to-green-50 py-24 overflow-hidden">
        {/* Background Decorations */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-[#15B46A] rounded-full opacity-10 blur-3xl"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-500 rounded-full opacity-10 blur-3xl"></div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <Badge className="mb-6 bg-[#15B46A]/10 text-[#15B46A] border-[#15B46A]/20 px-6 py-2 text-sm font-semibold">
                🚀 Revolutionary Ride-Hailing Platform
              </Badge>
            </motion.div>

            {/* Main Title */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <div className="text-9xl mb-8">🚕</div>
              <h1 className="text-5xl sm:text-6xl md:text-7xl font-bold text-gray-900 mb-6 leading-tight">
                Your Ride,{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#15B46A] to-[#0F9456]">
                  Your Price
                </span>
              </h1>
              <p className="text-xl md:text-2xl text-gray-600 mb-12 max-w-3xl mx-auto leading-relaxed">
                Request a taxi, negotiate your fare, and travel safely with JoltCab.
                The smartest way to get around town.
              </p>
            </motion.div>

            {/* CTA Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="flex flex-col sm:flex-row gap-4 justify-center items-center"
            >
              <Button
                size="lg"
                className="bg-gradient-to-r from-[#15B46A] to-[#0F9456] hover:from-[#0F9456] hover:to-[#15B46A] text-white px-10 py-7 text-lg rounded-full shadow-2xl hover:shadow-green-500/50 transition-all hover:scale-105"
                onClick={handleBookNow} // Changed onClick to handleBookNow
              >
                <Car className="w-6 h-6 mr-3" /> {/* Changed icon to Car */}
                Book Ride Now {/* Changed text */}
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-2 border-gray-900 text-gray-900 hover:bg-gray-900 hover:text-white px-10 py-7 text-lg rounded-full transition-all hover:scale-105"
              >
                <Download className="w-6 h-6 mr-3" />
                Download App
              </Button>
            </motion.div>

            {/* Trust Indicators */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.6 }}
              className="mt-16 flex flex-wrap justify-center gap-8 text-sm text-gray-600"
            >
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                  <CheckCircle className="w-6 h-6 text-green-600" />
                </div>
                <div className="text-left">
                  <p className="font-bold text-gray-900">100% Safe</p>
                  <p className="text-xs">Verified drivers</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                  <DollarSign className="w-6 h-6 text-blue-600" />
                </div>
                <div className="text-left">
                  <p className="font-bold text-gray-900">Fair Prices</p>
                  <p className="text-xs">You negotiate</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                  <Clock className="w-6 h-6 text-purple-600" />
                </div>
                <div className="text-left">
                  <p className="font-bold text-gray-900">24/7 Available</p>
                  <p className="text-xs">Always ready</p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-gradient-to-r from-[#15B46A] to-[#0F9456] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { icon: Car, label: "Active Drivers", value: "1,000+", color: "bg-white/20" },
              { icon: Users, label: "Happy Users", value: "10,000+", color: "bg-white/20" },
              { icon: Star, label: "Rides Completed", value: "50,000+", color: "bg-white/20" },
              { icon: Globe, label: "Cities Covered", value: "5+", color: "bg-white/20" }
            ].map((stat, index) => {
              const Icon = stat.icon;
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  className="text-center text-white"
                >
                  <div className={`w-16 h-16 ${stat.color} backdrop-blur-sm rounded-2xl flex items-center justify-center mx-auto mb-4`}>
                    <Icon className="w-8 h-8" />
                  </div>
                  <div className="text-4xl font-bold mb-2">{stat.value}</div>
                  <div className="text-white/90 font-medium">{stat.label}</div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="features" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <Badge className="mb-4 bg-blue-100 text-blue-600 border-0">How It Works</Badge>
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">Get Started in 3 Simple Steps</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Booking a ride has never been easier. Follow these simple steps.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                emoji: "📱",
                title: "1. Request",
                description: "Request a ride via WhatsApp or our mobile app. Enter your pickup and destination.",
                gradient: "from-blue-50 to-blue-100",
                iconBg: "bg-blue-500"
              },
              {
                emoji: "💰",
                title: "2. Negotiate",
                description: "Set your price and let drivers respond. Accept the best offer that works for you.",
                gradient: "from-green-50 to-green-100",
                iconBg: "bg-green-500"
              },
              {
                emoji: "🚗",
                title: "3. Travel",
                description: "Track your driver in real-time and enjoy a safe, comfortable ride to your destination.",
                gradient: "from-purple-50 to-purple-100",
                iconBg: "bg-purple-500"
              }
            ].map((step, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.2 }}
                whileHover={{ y: -10, transition: { duration: 0.3 } }}
              >
                <Card className={`text-center p-8 rounded-3xl bg-gradient-to-br ${step.gradient} border-0 shadow-xl hover:shadow-2xl transition-all h-full`}>
                  <CardContent className="p-0">
                    <div className="text-7xl mb-6">{step.emoji}</div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-4">{step.title}</h3>
                    <p className="text-gray-700 leading-relaxed text-lg">{step.description}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose JoltCab */}
      <section className="py-24 bg-gradient-to-br from-gray-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <Badge className="mb-4 bg-purple-100 text-purple-600 border-0">Why Choose Us</Badge>
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">Built for Your Convenience</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              We've thought of everything to make your ride experience exceptional
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: Shield, title: "100% Safe", desc: "Verified drivers and secure payments", color: "bg-green-500" },
              { icon: DollarSign, title: "Fair Prices", desc: "You negotiate your own fare", color: "bg-blue-500" },
              { icon: Clock, title: "24/7 Available", desc: "Always ready when you need us", color: "bg-purple-500" },
              { icon: Award, title: "Quality Service", desc: "Top-rated drivers and vehicles", color: "bg-orange-500" }
            ].map((feature, index) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  whileHover={{ scale: 1.05 }}
                >
                  <Card className="text-center p-6 rounded-2xl border-0 shadow-lg hover:shadow-2xl transition-all h-full">
                    <CardContent className="p-0">
                      <div className={`w-16 h-16 ${feature.color} rounded-2xl flex items-center justify-center mx-auto mb-4`}>
                        <Icon className="w-8 h-8 text-white" />
                      </div>
                      <h4 className="text-xl font-bold text-gray-900 mb-2">{feature.title}</h4>
                      <p className="text-gray-600">{feature.desc}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Passengers Section */}
      <section id="passengers" className="py-24 bg-gradient-to-br from-blue-50 to-indigo-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <Badge className="mb-6 bg-blue-600 text-white border-0 text-sm">For Passengers</Badge>
              <div className="text-7xl mb-6">👥</div>
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">Travel Smart, Pay Less</h2>
              <p className="text-xl text-gray-600 mb-8">
                Experience the future of ride-hailing where you're in control
              </p>

              <div className="space-y-4 mb-8">
                {[
                  "Negotiate your fare directly with drivers",
                  "Track your ride in real-time on the map",
                  "Multiple payment options for your convenience",
                  "Rate and review your experience"
                ].map((feature, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: index * 0.1 }}
                    className="flex items-start gap-4"
                  >
                    <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
                      <CheckCircle className="w-5 h-5 text-white" />
                    </div>
                    <span className="text-lg text-gray-700">{feature}</span>
                  </motion.div>
                ))}
              </div>

              <Button
                size="lg"
                className="bg-blue-600 hover:bg-blue-700 text-white px-10 py-6 text-lg rounded-full shadow-xl hover:shadow-2xl transition-all"
                onClick={() => window.open("https://wa.me/14707484747?text=Hello%20JoltCab,%20I%20need%20a%20ride", "_blank")}
              >
                Start Riding Now
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="relative"
            >
              <div className="aspect-square bg-gradient-to-br from-blue-600 to-indigo-600 rounded-[3rem] flex items-center justify-center text-white shadow-2xl">
                <div className="text-9xl">🚖</div>
              </div>
              <div className="absolute -top-6 -right-6 w-24 h-24 bg-yellow-400 rounded-full flex items-center justify-center shadow-xl">
                <span className="text-4xl">⭐</span>
              </div>
              <div className="absolute -bottom-6 -left-6 w-32 h-32 bg-white rounded-3xl flex items-center justify-center shadow-xl">
                <div className="text-center">
                  <p className="text-3xl font-bold text-gray-900">4.9</p>
                  <p className="text-sm text-gray-600">Rating</p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Drivers Section */}
      <section id="drivers" className="py-24 bg-gradient-to-br from-green-50 to-emerald-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="relative order-2 lg:order-1"
            >
              <div className="aspect-square bg-gradient-to-br from-gray-900 to-gray-700 rounded-[3rem] flex items-center justify-center text-white shadow-2xl">
                <div className="text-9xl">🚗</div>
              </div>
              <div className="absolute -top-6 -left-6 w-24 h-24 bg-green-500 rounded-full flex items-center justify-center shadow-xl">
                <span className="text-4xl">💰</span>
              </div>
              <div className="absolute -bottom-6 -right-6 w-32 h-32 bg-white rounded-3xl flex items-center justify-center shadow-xl">
                <div className="text-center">
                  <p className="text-3xl font-bold text-gray-900">85%</p>
                  <p className="text-sm text-gray-600">You Keep</p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="order-1 lg:order-2"
            >
              <Badge className="mb-6 bg-gray-900 text-white border-0 text-sm">For Drivers</Badge>
              <div className="text-7xl mb-6">👨‍✈️</div>
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">Be Your Own Boss</h2>
              <p className="text-xl text-gray-600 mb-8">
                Earn more with better rates and flexible scheduling
              </p>

              <div className="space-y-4 mb-8">
                {[
                  "Work on your own schedule - anytime, anywhere",
                  "Keep 85% of every ride - higher than competitors",
                  "Weekly direct deposits to your bank account",
                  "24/7 driver support and assistance"
                ].map((feature, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: index * 0.1 }}
                    className="flex items-start gap-4"
                  >
                    <div className="w-8 h-8 bg-gray-900 rounded-full flex items-center justify-center flex-shrink-0">
                      <CheckCircle className="w-5 h-5 text-white" />
                    </div>
                    <span className="text-lg text-gray-700">{feature}</span>
                  </motion.div>
                ))}
              </div>

              <Button
                size="lg"
                className="bg-gray-900 hover:bg-gray-800 text-white px-10 py-6 text-lg rounded-full shadow-xl hover:shadow-2xl transition-all"
                onClick={() => window.location.href = createPageUrl("DriverRegister")}
              >
                Become a Driver
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Business Solutions */}
      <section id="business" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <Badge className="mb-4 bg-orange-100 text-orange-600 border-0">Business Solutions</Badge>
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">Tailored for Your Business</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Whether you're a corporation, hotel, or dispatcher, we have the perfect solution
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                title: "Corporate",
                desc: "Manage employee transportation efficiently with corporate accounts and detailed reporting",
                icon: "💼",
                gradient: "from-purple-50 to-purple-100",
                linkText: "Get Started",
                link: "CorporateRegister",
                color: "purple"
              },
              {
                title: "Hotels",
                desc: "Provide premium transport services for your guests with seamless booking integration",
                icon: "🏨",
                gradient: "from-orange-50 to-orange-100",
                linkText: "Partner With Us",
                link: "HotelRegister",
                color: "orange"
              },
              {
                title: "Dispatchers",
                desc: "Coordinate rides across your network and earn commissions on every successful booking",
                icon: "📡",
                gradient: "from-blue-50 to-blue-100",
                linkText: "Join Network",
                link: "DispatcherRegister",
                color: "blue"
              }
            ].map((solution, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.2 }}
                whileHover={{ y: -10, transition: { duration: 0.3 } }}
                onClick={() => window.location.href = createPageUrl(solution.link)}
                className="cursor-pointer"
              >
                <Card className={`text-center p-8 rounded-3xl bg-gradient-to-br ${solution.gradient} border-0 shadow-xl hover:shadow-2xl transition-all h-full`}>
                  <CardContent className="p-0">
                    <div className="text-7xl mb-6">{solution.icon}</div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-4">{solution.title}</h3>
                    <p className="text-gray-700 mb-6 leading-relaxed">{solution.desc}</p>
                    <Button
                      variant="outline"
                      className="w-full border-2 border-gray-900 text-gray-900 hover:bg-gray-900 hover:text-white transition-all"
                    >
                      {solution.linkText}
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 bg-gradient-to-br from-gray-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <Badge className="mb-4 bg-yellow-100 text-yellow-700 border-0">Testimonials</Badge>
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">What Our Users Say</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Real reviews from real people who love JoltCab
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                name: "María González",
                role: "Regular User",
                avatar: "👩‍💼",
                rating: 5,
                text: "JoltCab me ayuda a ahorrar dinero en mis viajes diarios. ¡Puedo negociar el precio y siempre encuentro buenos conductores!",
                color: "bg-pink-50"
              },
              {
                name: "John Smith",
                role: "Driver Partner",
                avatar: "👨‍✈️",
                rating: 5,
                text: "Gano más con JoltCab que con otras apps. ¡Y tengo control total de mis tarifas! El mejor cambio que he hecho.",
                color: "bg-blue-50"
              },
              {
                name: "Carlos Ruiz",
                role: "Corporate Client",
                avatar: "👔",
                rating: 5,
                text: "Gestionar el transporte de nuestros empleados nunca fue tan fácil. La plataforma es intuitiva y el soporte excelente.",
                color: "bg-green-50"
              }
            ].map((testimonial, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.2 }}
              >
                <Card className={`p-6 rounded-2xl ${testimonial.color} border-0 shadow-lg hover:shadow-xl transition-all h-full`}>
                  <CardContent className="p-0">
                    <div className="flex items-center gap-4 mb-4">
                      <div className="text-5xl">{testimonial.avatar}</div>
                      <div>
                        <div className="font-bold text-gray-900">{testimonial.name}</div>
                        <div className="text-sm text-gray-600">{testimonial.role}</div>
                      </div>
                    </div>
                    <div className="flex gap-1 mb-4">
                      {[...Array(testimonial.rating)].map((_, i) => (
                        <Star key={i} className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                      ))}
                    </div>
                    <p className="text-gray-700 italic leading-relaxed">"{testimonial.text}"</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Coverage Map Section */}
      <section className="py-24 bg-gradient-to-br from-indigo-50 to-purple-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <Badge className="mb-4 bg-indigo-600 text-white border-0">Coverage</Badge>
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">Where We Operate</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Available in major cities and expanding rapidly
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <Card className="rounded-3xl overflow-hidden border-0 shadow-2xl">
              <CardContent className="p-0">
                <div className="bg-gradient-to-br from-indigo-600 to-purple-600 p-16 text-center text-white">
                  <div className="text-8xl mb-6">🗺️</div>
                  <h3 className="text-3xl font-bold mb-4">Available in 5+ Cities</h3>
                  <p className="text-xl text-white/90 mb-8">
                    Atlanta • New York • Miami • Los Angeles • Chicago
                  </p>
                  <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-6 py-3 rounded-full">
                    <Zap className="w-5 h-5" />
                    <span>Expanding to 20+ cities in 2024</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </section>

      {/* Newsletter Subscription */}
      <section className="py-24 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <Card className="rounded-3xl bg-gradient-to-br from-[#15B46A] to-[#0F9456] border-0 shadow-2xl overflow-hidden">
              <CardContent className="p-12 text-center text-white">
                <div className="text-6xl mb-6">📧</div>
                <h2 className="text-3xl md:text-4xl font-bold mb-4">Stay Updated</h2>
                <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
                  Get the latest news, promotions, and updates delivered to your inbox
                </p>
                <div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
                  <Input
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="flex-1 h-14 px-6 text-lg bg-white/20 backdrop-blur-sm border-white/30 text-white placeholder:text-white/70"
                  />
                  <Button
                    size="lg"
                    className="bg-white text-[#15B46A] hover:bg-gray-100 h-14 px-8 text-lg font-semibold"
                  >
                    Subscribe
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </section>

      {/* Technology Stack Section */}
      <section className="py-24 bg-gradient-to-br from-gray-900 to-gray-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <Badge className="mb-4 bg-white/20 text-white border-0">Technology</Badge>
            <h2 className="text-4xl md:text-5xl font-bold mb-4">Built on Industry-Proven Technology</h2>
            <p className="text-xl text-white/80 max-w-2xl mx-auto">
              We use cutting-edge, scalable technologies to ensure reliability and performance
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                category: "Frontend",
                icon: "📱",
                technologies: ["React Native", "Kotlin (Android)", "Swift (iOS)", "React.js"],
                color: "from-blue-500 to-blue-600"
              },
              {
                category: "Backend",
                icon: "⚙️",
                technologies: ["Node.js", "Express.js", "RESTful APIs"],
                color: "from-green-500 to-green-600"
              },
              {
                category: "Database",
                icon: "🗄️",
                technologies: ["MySQL", "High-speed data handling", "Scalable storage"],
                color: "from-orange-500 to-orange-600"
              },
              {
                category: "Real-Time",
                icon: "⚡",
                technologies: ["Socket.io", "SocketCluster", "Live fare negotiation", "Real-time tracking"],
                color: "from-purple-500 to-purple-600"
              },
              {
                category: "Cloud & Infrastructure",
                icon: "☁️",
                technologies: ["AWS (Amazon Web Services)", "Google Cloud Platform", "Linux servers"],
                color: "from-indigo-500 to-indigo-600"
              },
              {
                category: "Integrations",
                icon: "🔌",
                technologies: ["Google Maps API", "Payment Gateways", "SMS/Push Notifications", "Email Services"],
                color: "from-pink-500 to-pink-600"
              }
            ].map((tech, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
              >
                <Card className="bg-white/10 backdrop-blur-sm border-white/20 hover:bg-white/15 transition-all h-full">
                  <CardContent className="p-6">
                    <div className={`w-16 h-16 bg-gradient-to-br ${tech.color} rounded-2xl flex items-center justify-center text-3xl mb-4 shadow-lg`}>
                      {tech.icon}
                    </div>
                    <h3 className="text-2xl font-bold mb-4">{tech.category}</h3>
                    <ul className="space-y-2">
                      {tech.technologies.map((item, i) => (
                        <li key={i} className="flex items-center gap-2 text-white/80">
                          <CheckCircle className="w-4 h-4 text-green-400" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          {/* Key Features */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-16 grid md:grid-cols-4 gap-6"
          >
            {[
              { icon: "🚀", title: "Fast & Scalable", desc: "Handles millions of requests" },
              { icon: "🔒", title: "Secure", desc: "Enterprise-grade security" },
              { icon: "📊", title: "Real-Time", desc: "Instant updates & notifications" },
              { icon: "🌐", title: "Global", desc: "Multi-region deployment" }
            ].map((feature, index) => (
              <div key={index} className="text-center">
                <div className="text-5xl mb-3">{feature.icon}</div>
                <h4 className="text-xl font-bold mb-2">{feature.title}</h4>
                <p className="text-white/70">{feature.desc}</p>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-24 bg-gradient-to-r from-[#15B46A] to-[#0F9456] text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="text-7xl mb-8">🚀</div>
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              Ready to Start Your Journey?
            </h2>
            <p className="text-xl mb-10 text-white/90">
              Join thousands of happy users and drivers on JoltCab today
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                size="lg"
                className="bg-white text-[#15B46A] hover:bg-gray-100 px-10 py-7 text-lg rounded-full shadow-2xl hover:scale-105 transition-all"
                onClick={() => window.open("https://wa.me/14707484747?text=Hello%20JoltCab,%20I%20need%20a%20ride", "_blank")}
              >
                <MessageCircle className="w-6 h-6 mr-3" />
                Request a Ride Now
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-2 border-white text-white hover:bg-white hover:text-[#15B46A] px-10 py-7 text-lg rounded-full transition-all hover:scale-105"
                onClick={() => window.location.href = createPageUrl("DriverRegister")}
              >
                <Car className="w-6 h-6 mr-3" />
                Become a Driver
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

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
                <li><a href={createPageUrl("DriverRegister")} className="text-gray-400 hover:text-white transition-colors">Become a Driver</a></li>
                <li><a href={createPageUrl("Blog")} className="text-gray-400 hover:text-white transition-colors">Blog</a></li>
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

      {/* Booking Dialog */}
      {showBookingDialog && currentUser && (
        <RideBookingDialog
          isOpen={showBookingDialog}
          onClose={() => setShowBookingDialog(false)}
          user={currentUser}
        />
      )}
    </div>
  );
}
