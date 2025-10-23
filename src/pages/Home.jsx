import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  MessageCircle, Download, Shield, Car, Users, Star, CheckCircle,
  Briefcase, Hotel, Radio, ArrowRight, Menu, X, Globe, MapPin,
  Clock, DollarSign, TrendingUp, Phone, Mail
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function Home() {
  const [showAdminLink, setShowAdminLink] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    checkAdmin();
  }, []);

  const checkAdmin = async () => {
    try {
      const user = await base44.auth.me();
      if (user && user.role === 'admin') {
        setShowAdminLink(true);
      }
    } catch (error) {
      console.log("Not logged in");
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
          className="fixed bottom-8 right-8 z-50 bg-red-600 text-white px-6 py-3 rounded-full shadow-lg hover:shadow-xl transition-all flex items-center gap-2"
        >
          <Shield className="w-5 h-5" />
          Admin
        </motion.a>
      )}

      {/* Header */}
      <header className="bg-white shadow-sm border-b sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img
                src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68f7eae9d9887c2ac98e6d49/870b77da8_LogoAppjolt26.png"
                alt="JoltCab"
                className="h-12 w-12 rounded-xl"
              />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">JoltCab</h1>
                <p className="text-xs text-[#15B46A] font-semibold">Your Ride, Your Price</p>
              </div>
            </div>
            
            {/* Desktop Nav */}
            <nav className="hidden md:flex gap-6 items-center">
              <a href="#features" className="text-gray-700 hover:text-[#15B46A] font-medium transition-colors">Features</a>
              <a href="#drivers" className="text-gray-700 hover:text-[#15B46A] font-medium transition-colors">Drivers</a>
              <a href="#business" className="text-gray-700 hover:text-[#15B46A] font-medium transition-colors">Business</a>
              <a href={createPageUrl("Blog")} className="text-gray-700 hover:text-[#15B46A] font-medium transition-colors">Blog</a>
              <Button
                size="sm"
                className="bg-[#15B46A] hover:bg-[#0F9456] text-white"
                onClick={() => window.open("https://wa.me/14707484747?text=Hello%20JoltCab,%20I%20need%20a%20ride", "_blank")}
              >
                <MessageCircle className="w-4 h-4 mr-2" />
                Request Ride
              </Button>
            </nav>

            {/* Mobile Menu Button */}
            <button
              className="md:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

          {/* Mobile Menu */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="md:hidden mt-4 pb-4"
              >
                <div className="flex flex-col gap-4">
                  <a href="#features" className="text-gray-700 hover:text-[#15B46A] font-medium">Features</a>
                  <a href="#drivers" className="text-gray-700 hover:text-[#15B46A] font-medium">Drivers</a>
                  <a href="#business" className="text-gray-700 hover:text-[#15B46A] font-medium">Business</a>
                  <a href={createPageUrl("Blog")} className="text-gray-700 hover:text-[#15B46A] font-medium">Blog</a>
                  <Button
                    size="sm"
                    className="bg-[#15B46A] hover:bg-[#0F9456] text-white w-full"
                    onClick={() => window.open("https://wa.me/14707484747?text=Hello%20JoltCab,%20I%20need%20a%20ride", "_blank")}
                  >
                    <MessageCircle className="w-4 h-4 mr-2" />
                    Request Ride
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </header>

      {/* Hero */}
      <section className="bg-gradient-to-br from-gray-50 via-white to-green-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <Badge className="mb-6 bg-[#15B46A]/10 text-[#15B46A] hover:bg-[#15B46A]/20 text-base px-6 py-2">
              🚀 Revolutionary Ride-Hailing Platform
            </Badge>
            <div className="text-8xl mb-8">🚕</div>
            <h2 className="text-5xl md:text-7xl font-bold text-gray-900 mb-6 leading-tight">
              Your Ride, <span className="text-[#15B46A]">Your Price</span>
            </h2>
            <p className="text-xl md:text-2xl text-gray-600 mb-10 max-w-3xl mx-auto leading-relaxed">
              Request a taxi, negotiate your fare, and travel safely with JoltCab. The future of transportation is here.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                size="lg"
                className="bg-[#15B46A] hover:bg-[#0F9456] text-white px-10 py-7 text-lg rounded-xl shadow-lg hover:shadow-xl transition-all"
                onClick={() => window.open("https://wa.me/14707484747?text=Hello%20JoltCab,%20I%20need%20a%20ride", "_blank")}
              >
                <MessageCircle className="w-6 h-6 mr-3" />
                Request via WhatsApp
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-2 border-gray-900 text-gray-900 hover:bg-gray-900 hover:text-white px-10 py-7 text-lg rounded-xl transition-all"
              >
                <Download className="w-6 h-6 mr-3" />
                Download App
              </Button>
            </div>
            <div className="mt-12 flex flex-wrap justify-center gap-8 text-sm text-gray-600">
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="flex items-center gap-2"
              >
                <CheckCircle className="w-5 h-5 text-[#15B46A]" />
                <span className="font-medium">100% Safe & Secure</span>
              </motion.div>
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="flex items-center gap-2"
              >
                <CheckCircle className="w-5 h-5 text-[#15B46A]" />
                <span className="font-medium">Fair Negotiated Prices</span>
              </motion.div>
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="flex items-center gap-2"
              >
                <CheckCircle className="w-5 h-5 text-[#15B46A]" />
                <span className="font-medium">24/7 Availability</span>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-white py-16 border-y">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <motion.div 
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="text-center"
            >
              <Car className="w-12 h-12 mx-auto mb-4 text-[#15B46A]" />
              <div className="text-4xl font-bold text-gray-900 mb-2">1,000+</div>
              <div className="text-gray-600">Active Drivers</div>
            </motion.div>
            <motion.div 
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="text-center"
            >
              <Users className="w-12 h-12 mx-auto mb-4 text-[#15B46A]" />
              <div className="text-4xl font-bold text-gray-900 mb-2">10,000+</div>
              <div className="text-gray-600">Happy Users</div>
            </motion.div>
            <motion.div 
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="text-center"
            >
              <Star className="w-12 h-12 mx-auto mb-4 text-[#15B46A]" />
              <div className="text-4xl font-bold text-gray-900 mb-2">50,000+</div>
              <div className="text-gray-600">Rides Completed</div>
            </motion.div>
            <motion.div 
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
              className="text-center"
            >
              <CheckCircle className="w-12 h-12 mx-auto mb-4 text-[#15B46A]" />
              <div className="text-4xl font-bold text-gray-900 mb-2">5+</div>
              <div className="text-gray-600">Cities Covered</div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="features" className="py-20 bg-gradient-to-br from-gray-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">How It Works</h2>
            <p className="text-xl text-gray-600">Get started in 3 simple steps</p>
          </motion.div>
          <div className="grid md:grid-cols-3 gap-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center p-8 rounded-2xl bg-gradient-to-br from-blue-50 to-blue-100 hover:shadow-xl transition-shadow"
            >
              <div className="text-6xl mb-4">📱</div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">1. Request</h3>
              <p className="text-gray-700 text-lg">Request a ride via WhatsApp or our app in seconds</p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="text-center p-8 rounded-2xl bg-gradient-to-br from-green-50 to-green-100 hover:shadow-xl transition-shadow"
            >
              <div className="text-6xl mb-4">💰</div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">2. Negotiate</h3>
              <p className="text-gray-700 text-lg">Set your price and negotiate with verified drivers</p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="text-center p-8 rounded-2xl bg-gradient-to-br from-purple-50 to-purple-100 hover:shadow-xl transition-shadow"
            >
              <div className="text-6xl mb-4">🚗</div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">3. Travel</h3>
              <p className="text-gray-700 text-lg">Enjoy your safe ride to your destination</p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">Why Choose JoltCab?</h2>
            <p className="text-xl text-gray-600">Experience the future of ride-hailing</p>
          </motion.div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: Shield, title: "100% Safe", desc: "Verified drivers and secure payments", color: "blue" },
              { icon: DollarSign, title: "Fair Prices", desc: "You negotiate your own fare", color: "green" },
              { icon: Clock, title: "24/7 Available", desc: "Always ready when you need us", color: "purple" },
              { icon: Star, title: "Quality Service", desc: "Top-rated drivers and vehicles", color: "yellow" }
            ].map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="hover:shadow-lg transition-shadow h-full">
                  <CardContent className="p-6 text-center">
                    <div className={`w-16 h-16 mx-auto mb-4 rounded-full bg-${feature.color}-100 flex items-center justify-center`}>
                      <feature.icon className={`w-8 h-8 text-${feature.color}-600`} />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">{feature.title}</h3>
                    <p className="text-gray-600">{feature.desc}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Passengers */}
      <section className="py-20 bg-gradient-to-br from-blue-50 to-indigo-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <div className="text-6xl mb-6">👥</div>
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">For Passengers</h2>
              <p className="text-xl text-gray-600 mb-8">Travel smart, pay less</p>
              <div className="space-y-4 mb-8">
                {[
                  "Negotiate your fare directly with drivers",
                  "Track your ride in real-time on the map",
                  "Multiple secure payment options",
                  "Rate and review your driver",
                  "24/7 customer support",
                  "Save your favorite locations"
                ].map((feature, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-center gap-3"
                  >
                    <CheckCircle className="w-6 h-6 text-[#15B46A] flex-shrink-0" />
                    <span className="text-gray-700 text-lg">{feature}</span>
                  </motion.div>
                ))}
              </div>
              <Button
                size="lg"
                className="bg-[#15B46A] hover:bg-[#0F9456] text-white px-8 py-6 text-lg rounded-xl"
                onClick={() => window.open("https://wa.me/14707484747?text=Hello%20JoltCab,%20I%20need%20a%20ride", "_blank")}
              >
                Start Riding Now
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="relative"
            >
              <div className="aspect-square bg-gradient-to-br from-[#15B46A] to-[#0F9456] rounded-3xl flex items-center justify-center text-white text-9xl shadow-2xl">
                🚖
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Drivers */}
      <section id="drivers" className="py-20 bg-gradient-to-br from-green-50 to-emerald-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="relative order-2 md:order-1"
            >
              <div className="aspect-square bg-gradient-to-br from-gray-900 to-gray-700 rounded-3xl flex items-center justify-center text-white text-9xl shadow-2xl">
                🚗
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="order-1 md:order-2"
            >
              <div className="text-6xl mb-6">👨‍✈️</div>
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">Drive with JoltCab</h2>
              <p className="text-xl text-gray-600 mb-8">Earn more, keep more. Be your own boss.</p>
              <div className="space-y-4 mb-8">
                {[
                  "Set your own schedule - work when you want",
                  "Higher earnings with no hidden fees",
                  "Fast weekly payouts directly to your account",
                  "24/7 driver support team",
                  "Bonus opportunities and incentives",
                  "Complete flexibility and independence"
                ].map((feature, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: 20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-center gap-3"
                  >
                    <CheckCircle className="w-6 h-6 text-[#15B46A] flex-shrink-0" />
                    <span className="text-gray-700 text-lg">{feature}</span>
                  </motion.div>
                ))}
              </div>
              <Button
                size="lg"
                className="bg-gray-900 hover:bg-gray-800 text-white px-8 py-6 text-lg rounded-xl"
                onClick={() => window.location.href = createPageUrl("DriverRegister")}
              >
                Become a Driver
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Business */}
      <section id="business" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">Business Solutions</h2>
            <p className="text-xl text-gray-600">Tailored transportation solutions for your business</p>
          </motion.div>
          <div className="grid md:grid-cols-3 gap-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              onClick={() => window.location.href = createPageUrl("CorporateRegister")}
              className="cursor-pointer"
            >
              <Card className="hover:shadow-2xl transition-all h-full group">
                <CardContent className="p-8 text-center">
                  <div className="text-6xl mb-6">💼</div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-3">Corporate</h3>
                  <p className="text-gray-700 mb-6">Manage employee transportation efficiently with dedicated accounts and reporting</p>
                  <div className="space-y-2 text-left mb-6">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <CheckCircle className="w-4 h-4 text-[#15B46A]" />
                      <span>Centralized billing</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <CheckCircle className="w-4 h-4 text-[#15B46A]" />
                      <span>Expense tracking</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <CheckCircle className="w-4 h-4 text-[#15B46A]" />
                      <span>Priority support</span>
                    </div>
                  </div>
                  <Button className="w-full bg-purple-600 hover:bg-purple-700 text-white group-hover:shadow-lg transition-all">
                    Learn More
                    <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              onClick={() => window.location.href = createPageUrl("HotelRegister")}
              className="cursor-pointer"
            >
              <Card className="hover:shadow-2xl transition-all h-full group">
                <CardContent className="p-8 text-center">
                  <div className="text-6xl mb-6">🏨</div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-3">Hotels</h3>
                  <p className="text-gray-700 mb-6">Provide premium transport services for your guests with seamless integration</p>
                  <div className="space-y-2 text-left mb-6">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <CheckCircle className="w-4 h-4 text-[#15B46A]" />
                      <span>Guest booking system</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <CheckCircle className="w-4 h-4 text-[#15B46A]" />
                      <span>Commission tracking</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <CheckCircle className="w-4 h-4 text-[#15B46A]" />
                      <span>API integration</span>
                    </div>
                  </div>
                  <Button className="w-full bg-orange-600 hover:bg-orange-700 text-white group-hover:shadow-lg transition-all">
                    Learn More
                    <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              onClick={() => window.location.href = createPageUrl("DispatcherRegister")}
              className="cursor-pointer"
            >
              <Card className="hover:shadow-2xl transition-all h-full group">
                <CardContent className="p-8 text-center">
                  <div className="text-6xl mb-6">📡</div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-3">Dispatchers</h3>
                  <p className="text-gray-700 mb-6">Coordinate rides efficiently and earn commissions on every successful trip</p>
                  <div className="space-y-2 text-left mb-6">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <CheckCircle className="w-4 h-4 text-[#15B46A]" />
                      <span>Real-time dashboard</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <CheckCircle className="w-4 h-4 text-[#15B46A]" />
                      <span>Automated matching</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <CheckCircle className="w-4 h-4 text-[#15B46A]" />
                      <span>Performance analytics</span>
                    </div>
                  </div>
                  <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white group-hover:shadow-lg transition-all">
                    Learn More
                    <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-gradient-to-br from-gray-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">What Our Users Say</h2>
            <p className="text-xl text-gray-600">Real reviews from real people</p>
          </motion.div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                name: "María González",
                role: "Regular User",
                avatar: "👩‍💼",
                text: "JoltCab me ayuda a ahorrar dinero en mis viajes diarios. ¡Puedo negociar el precio!",
                rating: 5
              },
              {
                name: "John Smith",
                role: "Driver",
                avatar: "👨‍✈️",
                text: "Gano más con JoltCab que con otras apps. ¡Y tengo control total de mis tarifas!",
                rating: 5
              },
              {
                name: "Carlos Ruiz",
                role: "Corporate Client",
                avatar: "👔",
                text: "Gestionar el transporte de nuestros empleados nunca fue tan fácil.",
                rating: 5
              }
            ].map((testimonial, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="hover:shadow-lg transition-shadow h-full">
                  <CardContent className="p-6">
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
                    <p className="text-gray-700 italic">"{testimonial.text}"</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Coverage Map */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">Where We Operate</h2>
            <p className="text-xl text-gray-600">Available in major cities across the region</p>
          </motion.div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { city: "Atlanta", state: "Georgia", icon: "🏙️", status: "Active" },
              { city: "Miami", state: "Florida", icon: "🌴", status: "Active" },
              { city: "New York", state: "New York", icon: "🗽", status: "Active" },
              { city: "Chicago", state: "Illinois", icon: "🌆", status: "Coming Soon" },
              { city: "Los Angeles", state: "California", icon: "🌟", status: "Coming Soon" },
              { city: "Houston", state: "Texas", icon: "🤠", status: "Coming Soon" }
            ].map((location, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="text-4xl">{location.icon}</div>
                      <Badge className={location.status === "Active" ? "bg-green-500" : "bg-gray-400"}>
                        {location.status}
                      </Badge>
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-1">{location.city}</h3>
                    <p className="text-gray-600 flex items-center gap-1">
                      <MapPin className="w-4 h-4" />
                      {location.state}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-r from-[#15B46A] to-[#0F9456] text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              Ready to Start Your Journey?
            </h2>
            <p className="text-xl mb-10 text-white/90">
              Join thousands of happy users and drivers on JoltCab
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                size="lg"
                className="bg-white text-[#15B46A] hover:bg-gray-100 px-10 py-6 text-lg rounded-xl"
                onClick={() => window.open("https://wa.me/14707484747?text=Hello%20JoltCab,%20I%20need%20a%20ride", "_blank")}
              >
                <MessageCircle className="w-6 h-6 mr-3" />
                Request a Ride Now
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-2 border-white text-white hover:bg-white hover:text-[#15B46A] px-10 py-6 text-lg rounded-xl"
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
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div className="col-span-2">
              <div className="flex items-center gap-3 mb-4">
                <img
                  src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68f7eae9d9887c2ac98e6d49/870b77da8_LogoAppjolt26.png"
                  alt="JoltCab"
                  className="h-12 w-12 rounded-lg"
                />
                <div>
                  <span className="text-2xl font-bold">JoltCab</span>
                  <p className="text-sm text-gray-400">Your ride, your price</p>
                </div>
              </div>
              <p className="text-gray-400 max-w-md">
                The revolutionary ride-hailing platform where you negotiate your own fare. 
                Safe, fair, and available 24/7.
              </p>
            </div>
            <div>
              <h4 className="font-bold mb-4">Quick Links</h4>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#features" className="hover:text-white transition-colors">Features</a></li>
                <li><a href={createPageUrl("DriverRegister")} className="hover:text-white transition-colors">Become a Driver</a></li>
                <li><a href={createPageUrl("Blog")} className="hover:text-white transition-colors">Blog</a></li>
                <li><a href="#business" className="hover:text-white transition-colors">Business</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4">Contact</h4>
              <div className="space-y-2 text-gray-400">
                <p className="flex items-center gap-2">
                  <Phone className="w-4 h-4" />
                  +1 470 748 4747
                </p>
                <p className="flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  info@joltcab.com
                </p>
              </div>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-8 text-center text-gray-400 text-sm">
            © 2024 JoltCab. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}