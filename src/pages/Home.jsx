import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  MessageCircle, Download, Shield, Car, Users, DollarSign, 
  Star, Clock, CheckCircle, Globe, MapPin, TrendingUp,
  Briefcase, Hotel, Radio, Menu, X, ChevronRight
} from "lucide-react";
import { motion } from "framer-motion";

export default function Home() {
  const [showAdminLink, setShowAdminLink] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [language, setLanguage] = useState('en');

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

  // Translations
  const t = {
    en: {
      nav: { features: "Features", drivers: "Drivers", blog: "Blog", business: "Business" },
      hero: {
        badge: "🚀 Revolutionary Ride-Hailing",
        title: "Your Ride,",
        titleHighlight: "Your Price",
        subtitle: "Request a taxi, negotiate your fare, and travel safely with JoltCab",
        ctaWhatsApp: "Request via WhatsApp",
        ctaDownload: "Download App"
      },
      features: {
        title: "How It Works",
        subtitle: "Get started in 3 simple steps",
        step1: { title: "1. Request", desc: "Request a ride via WhatsApp or our app" },
        step2: { title: "2. Negotiate", desc: "Set your price and negotiate with drivers" },
        step3: { title: "3. Travel", desc: "Enjoy your ride safely to your destination" }
      },
      whyChoose: {
        title: "Why Choose JoltCab?",
        safe: { title: "100% Safe", desc: "Verified drivers and secure payments" },
        fair: { title: "Fair Prices", desc: "You negotiate your own fare" },
        available: { title: "24/7 Available", desc: "Always ready when you need us" },
        quality: { title: "Quality Service", desc: "Top-rated drivers and vehicles" }
      },
      passengers: {
        title: "For Passengers",
        subtitle: "Travel smart, pay less",
        feature1: "Negotiate your fare",
        feature2: "Track your ride in real-time",
        feature3: "Multiple payment options",
        feature4: "Rate your driver",
        cta: "Start Riding"
      },
      drivers: {
        title: "Drive with JoltCab",
        subtitle: "Earn more, keep more. Be your own boss.",
        feature1: "Flexible schedule",
        feature2: "Higher earnings",
        feature3: "Weekly payouts",
        feature4: "24/7 support",
        cta: "Become a Driver"
      },
      business: {
        title: "Business Solutions",
        corporate: {
          title: "Corporate",
          desc: "Manage employee transportation efficiently",
          icon: "💼"
        },
        hotel: {
          title: "Hotels",
          desc: "Provide premium transport for your guests",
          icon: "🏨"
        },
        dispatcher: {
          title: "Dispatchers",
          desc: "Coordinate rides and earn commissions",
          icon: "📡"
        }
      },
      stats: {
        drivers: "Active Drivers",
        users: "Happy Users",
        rides: "Rides Completed",
        cities: "Cities Covered"
      },
      testimonials: {
        title: "What Our Users Say",
        subtitle: "Real reviews from real people"
      },
      coverage: {
        title: "Where We Operate",
        subtitle: "Available in major cities"
      },
      footer: {
        tagline: "Your ride, your price",
        quickLinks: "Quick Links",
        contact: "Contact",
        whatsapp: "WhatsApp:",
        email: "Email:",
        copyright: "© 2024 JoltCab. All rights reserved."
      }
    },
    es: {
      nav: { features: "Características", drivers: "Conductores", blog: "Blog", business: "Negocios" },
      hero: {
        badge: "🚀 Transporte Revolucionario",
        title: "Tu Viaje,",
        titleHighlight: "Tu Precio",
        subtitle: "Solicita un taxi, negocia tu tarifa y viaja seguro con JoltCab",
        ctaWhatsApp: "Solicitar por WhatsApp",
        ctaDownload: "Descargar App"
      },
      features: {
        title: "Cómo Funciona",
        subtitle: "Comienza en 3 simples pasos",
        step1: { title: "1. Solicita", desc: "Solicita un viaje por WhatsApp o nuestra app" },
        step2: { title: "2. Negocia", desc: "Establece tu precio y negocia con conductores" },
        step3: { title: "3. Viaja", desc: "Disfruta tu viaje seguro a tu destino" }
      },
      whyChoose: {
        title: "¿Por Qué Elegir JoltCab?",
        safe: { title: "100% Seguro", desc: "Conductores verificados y pagos seguros" },
        fair: { title: "Precios Justos", desc: "Tú negocias tu propia tarifa" },
        available: { title: "Disponible 24/7", desc: "Siempre listos cuando nos necesitas" },
        quality: { title: "Servicio de Calidad", desc: "Conductores y vehículos mejor calificados" }
      },
      passengers: {
        title: "Para Pasajeros",
        subtitle: "Viaja inteligente, paga menos",
        feature1: "Negocia tu tarifa",
        feature2: "Rastrea tu viaje en tiempo real",
        feature3: "Múltiples opciones de pago",
        feature4: "Califica a tu conductor",
        cta: "Comenzar a Viajar"
      },
      drivers: {
        title: "Conduce con JoltCab",
        subtitle: "Gana más, quédate con más. Sé tu propio jefe.",
        feature1: "Horario flexible",
        feature2: "Mayores ganancias",
        feature3: "Pagos semanales",
        feature4: "Soporte 24/7",
        cta: "Ser Conductor"
      },
      business: {
        title: "Soluciones Empresariales",
        corporate: {
          title: "Corporativo",
          desc: "Gestiona el transporte de empleados eficientemente",
          icon: "💼"
        },
        hotel: {
          title: "Hoteles",
          desc: "Proporciona transporte premium para tus huéspedes",
          icon: "🏨"
        },
        dispatcher: {
          title: "Despachadores",
          desc: "Coordina viajes y gana comisiones",
          icon: "📡"
        }
      },
      stats: {
        drivers: "Conductores Activos",
        users: "Usuarios Felices",
        rides: "Viajes Completados",
        cities: "Ciudades Cubiertas"
      },
      testimonials: {
        title: "Lo Que Dicen Nuestros Usuarios",
        subtitle: "Reseñas reales de personas reales"
      },
      coverage: {
        title: "Dónde Operamos",
        subtitle: "Disponible en las principales ciudades"
      },
      footer: {
        tagline: "Tu viaje, tu precio",
        quickLinks: "Enlaces Rápidos",
        contact: "Contacto",
        whatsapp: "WhatsApp:",
        email: "Email:",
        copyright: "© 2024 JoltCab. Todos los derechos reservados."
      }
    }
  };

  const content = t[language] || t.en;

  const testimonials = [
    {
      name: "María González",
      role: "Regular User",
      image: "👩‍💼",
      text: "JoltCab me ayuda a ahorrar dinero en mis viajes diarios. ¡Puedo negociar el precio!",
      rating: 5
    },
    {
      name: "John Smith",
      role: "Driver",
      image: "👨‍✈️",
      text: "Gano más con JoltCab que con otras apps. ¡Y tengo control total de mis tarifas!",
      rating: 5
    },
    {
      name: "Carlos Ruiz",
      role: "Corporate Client",
      image: "👔",
      text: "Gestionar el transporte de nuestros empleados nunca fue tan fácil.",
      rating: 5
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-green-50">
      {/* Admin Link */}
      {showAdminLink && (
        <motion.a
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          href={createPageUrl("AdminPanel")}
          className="fixed bottom-8 right-8 z-50 bg-red-600 text-white px-6 py-3 rounded-full shadow-xl hover:shadow-2xl transition-all flex items-center gap-2 hover:scale-105"
        >
          <Shield className="w-5 h-5" />
          Admin Panel
        </motion.a>
      )}

      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md shadow-sm sticky top-0 z-40 border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            {/* Logo */}
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-3"
            >
              <img
                src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68f7eae9d9887c2ac98e6d49/870b77da8_LogoAppjolt26.png"
                alt="JoltCab"
                className="h-14 w-14 rounded-xl shadow-lg"
              />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">JoltCab</h1>
                <p className="text-xs text-[#15B46A] font-semibold">Your Ride, Your Price</p>
              </div>
            </motion.div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-8">
              <a href="#features" className="text-gray-700 hover:text-[#15B46A] font-medium transition-colors">
                {content.nav.features}
              </a>
              <a href="#drivers" className="text-gray-700 hover:text-[#15B46A] font-medium transition-colors">
                {content.nav.drivers}
              </a>
              <a href="#business" className="text-gray-700 hover:text-[#15B46A] font-medium transition-colors">
                {content.nav.business}
              </a>
              <a href={createPageUrl("Blog")} className="text-gray-700 hover:text-[#15B46A] font-medium transition-colors">
                {content.nav.blog}
              </a>
              
              {/* Language Switcher */}
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="px-3 py-2 rounded-lg border border-gray-200 text-sm font-medium text-gray-700 hover:border-[#15B46A] transition-colors cursor-pointer"
              >
                <option value="en">🇺🇸 EN</option>
                <option value="es">🇪🇸 ES</option>
              </select>

              <Button
                size="sm"
                className="bg-[#15B46A] hover:bg-[#0F9456] text-white rounded-full px-6"
                onClick={() => window.open("https://wa.me/14707484747?text=Hello%20JoltCab,%20I%20need%20a%20ride", "_blank")}
              >
                <MessageCircle className="w-4 h-4 mr-2" />
                Request Ride
              </Button>
            </nav>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

          {/* Mobile Menu */}
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden py-4 border-t border-gray-100"
            >
              <div className="flex flex-col gap-4">
                <a href="#features" className="text-gray-700 hover:text-[#15B46A] font-medium">
                  {content.nav.features}
                </a>
                <a href="#drivers" className="text-gray-700 hover:text-[#15B46A] font-medium">
                  {content.nav.drivers}
                </a>
                <a href="#business" className="text-gray-700 hover:text-[#15B46A] font-medium">
                  {content.nav.business}
                </a>
                <a href={createPageUrl("Blog")} className="text-gray-700 hover:text-[#15B46A] font-medium">
                  {content.nav.blog}
                </a>
                <Button
                  className="bg-[#15B46A] hover:bg-[#0F9456] text-white w-full"
                  onClick={() => window.open("https://wa.me/14707484747?text=Hello%20JoltCab,%20I%20need%20a%20ride", "_blank")}
                >
                  <MessageCircle className="w-4 h-4 mr-2" />
                  Request Ride
                </Button>
              </div>
            </motion.div>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#15B46A]/10 via-transparent to-blue-500/10"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-32 relative">
          <div className="text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <Badge className="mb-6 px-6 py-2 text-sm bg-[#15B46A]/10 text-[#15B46A] border-[#15B46A]/20">
                {content.hero.badge}
              </Badge>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-8xl mb-8"
            >
              🚕
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="text-5xl md:text-7xl font-bold text-gray-900 mb-6"
            >
              {content.hero.title}{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#15B46A] to-[#0F9456]">
                {content.hero.titleHighlight}
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="text-xl md:text-2xl text-gray-600 mb-10 max-w-3xl mx-auto"
            >
              {content.hero.subtitle}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.5 }}
              className="flex flex-col sm:flex-row gap-4 justify-center"
            >
              <Button
                size="lg"
                className="bg-[#15B46A] hover:bg-[#0F9456] text-white px-10 py-7 text-lg rounded-full shadow-xl hover:shadow-2xl transition-all"
                onClick={() => window.open("https://wa.me/14707484747?text=Hello%20JoltCab,%20I%20need%20a%20ride", "_blank")}
              >
                <MessageCircle className="w-6 h-6 mr-3" />
                {content.hero.ctaWhatsApp}
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-2 border-gray-900 text-gray-900 hover:bg-gray-900 hover:text-white px-10 py-7 text-lg rounded-full shadow-lg hover:shadow-xl transition-all"
              >
                <Download className="w-6 h-6 mr-3" />
                {content.hero.ctaDownload}
              </Button>
            </motion.div>

            {/* Trust Badges */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.6 }}
              className="mt-16 flex flex-wrap justify-center gap-8 text-sm text-gray-600"
            >
              <div className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-[#15B46A]" />
                <span className="font-medium">{content.whyChoose.safe.title}</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-[#15B46A]" />
                <span className="font-medium">{content.whyChoose.fair.title}</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-[#15B46A]" />
                <span className="font-medium">{content.whyChoose.available.title}</span>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-white py-16 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { icon: Car, value: "1,000+", label: content.stats.drivers },
              { icon: Users, value: "10,000+", label: content.stats.users },
              { icon: TrendingUp, value: "50,000+", label: content.stats.rides },
              { icon: MapPin, value: "5+", label: content.stats.cities }
            ].map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="text-center"
              >
                <stat.icon className="w-12 h-12 mx-auto mb-4 text-[#15B46A]" />
                <div className="text-4xl font-bold text-gray-900 mb-2">{stat.value}</div>
                <div className="text-gray-600">{stat.label}</div>
              </motion.div>
            ))}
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
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              {content.features.title}
            </h2>
            <p className="text-xl text-gray-600">{content.features.subtitle}</p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { emoji: "📱", ...content.features.step1, color: "from-blue-50 to-blue-100" },
              { emoji: "💰", ...content.features.step2, color: "from-green-50 to-green-100" },
              { emoji: "🚗", ...content.features.step3, color: "from-purple-50 to-purple-100" }
            ].map((step, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.2 }}
              >
                <Card className={`text-center p-8 rounded-2xl bg-gradient-to-br ${step.color} border-0 shadow-lg hover:shadow-xl transition-all`}>
                  <CardContent className="p-0">
                    <div className="text-6xl mb-6">{step.emoji}</div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-3">{step.title}</h3>
                    <p className="text-gray-700 text-lg">{step.desc}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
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
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              {content.whyChoose.title}
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: Shield, ...content.whyChoose.safe, color: "text-green-600", bg: "bg-green-50" },
              { icon: DollarSign, ...content.whyChoose.fair, color: "text-blue-600", bg: "bg-blue-50" },
              { icon: Clock, ...content.whyChoose.available, color: "text-purple-600", bg: "bg-purple-50" },
              { icon: Star, ...content.whyChoose.quality, color: "text-orange-600", bg: "bg-orange-50" }
            ].map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="text-center p-6 border-0 shadow-lg hover:shadow-xl transition-all">
                  <CardContent className="p-0">
                    <div className={`w-16 h-16 ${feature.bg} rounded-2xl flex items-center justify-center mx-auto mb-4`}>
                      <feature.icon className={`w-8 h-8 ${feature.color}`} />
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

      {/* Passengers Section */}
      <section className="py-20 bg-gradient-to-br from-blue-50 to-indigo-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <div className="text-6xl mb-6">👥</div>
              <h2 className="text-4xl font-bold text-gray-900 mb-4">
                {content.passengers.title}
              </h2>
              <p className="text-xl text-gray-600 mb-8">{content.passengers.subtitle}</p>
              
              <div className="space-y-4 mb-8">
                {[
                  content.passengers.feature1,
                  content.passengers.feature2,
                  content.passengers.feature3,
                  content.passengers.feature4
                ].map((feature, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <CheckCircle className="w-6 h-6 text-[#15B46A] flex-shrink-0" />
                    <span className="text-gray-700 text-lg">{feature}</span>
                  </div>
                ))}
              </div>

              <Button
                size="lg"
                className="bg-[#15B46A] hover:bg-[#0F9456] text-white px-8 py-6 text-lg rounded-full"
                onClick={() => window.open("https://wa.me/14707484747?text=Hello%20JoltCab,%20I%20need%20a%20ride", "_blank")}
              >
                {content.passengers.cta}
                <ChevronRight className="w-5 h-5 ml-2" />
              </Button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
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

      {/* Drivers Section */}
      <section id="drivers" className="py-20 bg-gradient-to-br from-green-50 to-emerald-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="order-2 md:order-1 relative"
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
              <h2 className="text-4xl font-bold text-gray-900 mb-4">
                {content.drivers.title}
              </h2>
              <p className="text-xl text-gray-600 mb-8">{content.drivers.subtitle}</p>
              
              <div className="space-y-4 mb-8">
                {[
                  content.drivers.feature1,
                  content.drivers.feature2,
                  content.drivers.feature3,
                  content.drivers.feature4
                ].map((feature, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <CheckCircle className="w-6 h-6 text-[#15B46A] flex-shrink-0" />
                    <span className="text-gray-700 text-lg">{feature}</span>
                  </div>
                ))}
              </div>

              <Button
                size="lg"
                className="bg-gray-900 hover:bg-gray-800 text-white px-8 py-6 text-lg rounded-full"
                onClick={() => window.location.href = createPageUrl("DriverRegister")}
              >
                {content.drivers.cta}
                <ChevronRight className="w-5 h-5 ml-2" />
              </Button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Business Solutions */}
      <section id="business" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              {content.business.title}
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { ...content.business.corporate, link: "CorporateRegister", color: "from-purple-50 to-purple-100" },
              { ...content.business.hotel, link: "HotelRegister", color: "from-orange-50 to-orange-100" },
              { ...content.business.dispatcher, link: "DispatcherRegister", color: "from-blue-50 to-blue-100" }
            ].map((solution, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.2 }}
              >
                <Card className={`text-center p-8 rounded-2xl bg-gradient-to-br ${solution.color} border-0 shadow-lg hover:shadow-xl transition-all cursor-pointer`}
                  onClick={() => window.location.href = createPageUrl(solution.link)}
                >
                  <CardContent className="p-0">
                    <div className="text-6xl mb-6">{solution.icon}</div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-3">{solution.title}</h3>
                    <p className="text-gray-700 mb-6">{solution.desc}</p>
                    <Button variant="outline" className="w-full">
                      Learn More
                      <ChevronRight className="w-4 h-4 ml-2" />
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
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
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              {content.testimonials.title}
            </h2>
            <p className="text-xl text-gray-600">{content.testimonials.subtitle}</p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.2 }}
              >
                <Card className="p-6 border-0 shadow-lg hover:shadow-xl transition-all">
                  <CardContent className="p-0">
                    <div className="flex items-center gap-4 mb-4">
                      <div className="text-5xl">{testimonial.image}</div>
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

      {/* CTA Section */}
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
                className="bg-white text-[#15B46A] hover:bg-gray-100 px-10 py-7 text-lg rounded-full shadow-xl"
                onClick={() => window.open("https://wa.me/14707484747?text=Hello%20JoltCab,%20I%20need%20a%20ride", "_blank")}
              >
                <MessageCircle className="w-6 h-6 mr-3" />
                Request a Ride Now
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-2 border-white text-white hover:bg-white hover:text-[#15B46A] px-10 py-7 text-lg rounded-full"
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
            {/* Logo & Tagline */}
            <div className="col-span-2">
              <div className="flex items-center gap-3 mb-4">
                <img
                  src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68f7eae9d9887c2ac98e6d49/870b77da8_LogoAppjolt26.png"
                  alt="JoltCab"
                  className="h-12 w-12 rounded-lg"
                />
                <div>
                  <span className="text-2xl font-bold">JoltCab</span>
                  <p className="text-sm text-gray-400">{content.footer.tagline}</p>
                </div>
              </div>
              <p className="text-gray-400 max-w-md">
                The revolutionary ride-hailing platform where you negotiate your own fare. 
                Safe, fair, and available 24/7.
              </p>
            </div>

            {/* Quick Links */}
            <div>
              <h4 className="font-bold mb-4">{content.footer.quickLinks}</h4>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#features" className="hover:text-white transition-colors">Features</a></li>
                <li><a href={createPageUrl("DriverRegister")} className="hover:text-white transition-colors">Become a Driver</a></li>
                <li><a href={createPageUrl("Blog")} className="hover:text-white transition-colors">Blog</a></li>
                <li><a href="#business" className="hover:text-white transition-colors">Business</a></li>
              </ul>
            </div>

            {/* Contact */}
            <div>
              <h4 className="font-bold mb-4">{content.footer.contact}</h4>
              <div className="space-y-2 text-gray-400">
                <p className="flex items-center gap-2">
                  <MessageCircle className="w-4 h-4" />
                  {content.footer.whatsapp} +1 470 748 4747
                </p>
                <p className="flex items-center gap-2">
                  <Globe className="w-4 h-4" />
                  {content.footer.email} info@joltcab.com
                </p>
              </div>
            </div>
          </div>

          <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-gray-400 text-sm">{content.footer.copyright}</p>
            <div className="flex gap-6">
              <a href="#" className="text-gray-400 hover:text-white transition-colors">Privacy</a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors">Terms</a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors">Support</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}