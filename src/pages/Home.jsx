import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";
import { MessageCircle, Download, Shield, Car, Users, Star, CheckCircle } from "lucide-react";

export default function Home() {
  const [showAdminLink, setShowAdminLink] = useState(false);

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
        <a
          href={createPageUrl("AdminPanel")}
          className="fixed bottom-8 right-8 z-50 bg-red-600 text-white px-6 py-3 rounded-full shadow-lg hover:shadow-xl transition-all flex items-center gap-2"
        >
          <Shield className="w-5 h-5" />
          Admin
        </a>
      )}

      {/* Header */}
      <header className="bg-white shadow-sm border-b">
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
            <nav className="hidden md:flex gap-6">
              <a href="#features" className="text-gray-700 hover:text-[#15B46A] font-medium">Features</a>
              <a href="#drivers" className="text-gray-700 hover:text-[#15B46A] font-medium">Drivers</a>
              <a href={createPageUrl("Blog")} className="text-gray-700 hover:text-[#15B46A] font-medium">Blog</a>
              <Button
                size="sm"
                className="bg-[#15B46A] hover:bg-[#0F9456] text-white"
                onClick={() => window.open("https://wa.me/14707484747?text=Hello%20JoltCab,%20I%20need%20a%20ride", "_blank")}
              >
                <MessageCircle className="w-4 h-4 mr-2" />
                Request Ride
              </Button>
            </nav>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="bg-gradient-to-br from-gray-50 to-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="text-8xl mb-8">🚕</div>
            <h2 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
              Your Ride, <span className="text-[#15B46A]">Your Price</span>
            </h2>
            <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto">
              Request a taxi, negotiate your fare, and travel safely with JoltCab
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                size="lg"
                className="bg-[#15B46A] hover:bg-[#0F9456] text-white px-10 py-6 text-lg"
                onClick={() => window.open("https://wa.me/14707484747?text=Hello%20JoltCab,%20I%20need%20a%20ride", "_blank")}
              >
                <MessageCircle className="w-6 h-6 mr-3" />
                Request via WhatsApp
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-2 px-10 py-6 text-lg"
              >
                <Download className="w-6 h-6 mr-3" />
                Download App
              </Button>
            </div>
            <div className="mt-12 flex flex-wrap justify-center gap-8 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-[#15B46A]" />
                <span className="font-medium">100% Safe</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-[#15B46A]" />
                <span className="font-medium">Fair Prices</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-[#15B46A]" />
                <span className="font-medium">24/7 Available</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-white py-16 border-y">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <Car className="w-12 h-12 mx-auto mb-4 text-[#15B46A]" />
              <div className="text-4xl font-bold text-gray-900 mb-2">1,000+</div>
              <div className="text-gray-600">Active Drivers</div>
            </div>
            <div>
              <Users className="w-12 h-12 mx-auto mb-4 text-[#15B46A]" />
              <div className="text-4xl font-bold text-gray-900 mb-2">10,000+</div>
              <div className="text-gray-600">Happy Users</div>
            </div>
            <div>
              <Star className="w-12 h-12 mx-auto mb-4 text-[#15B46A]" />
              <div className="text-4xl font-bold text-gray-900 mb-2">50,000+</div>
              <div className="text-gray-600">Rides Completed</div>
            </div>
            <div>
              <CheckCircle className="w-12 h-12 mx-auto mb-4 text-[#15B46A]" />
              <div className="text-4xl font-bold text-gray-900 mb-2">5+</div>
              <div className="text-gray-600">Cities Covered</div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="features" className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">How It Works</h2>
            <p className="text-xl text-gray-600">Get started in 3 simple steps</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center p-8 rounded-2xl bg-gradient-to-br from-blue-50 to-blue-100">
              <div className="text-6xl mb-4">📱</div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">1. Request</h3>
              <p className="text-gray-700 text-lg">Request a ride via WhatsApp or our app</p>
            </div>
            <div className="text-center p-8 rounded-2xl bg-gradient-to-br from-green-50 to-green-100">
              <div className="text-6xl mb-4">💰</div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">2. Negotiate</h3>
              <p className="text-gray-700 text-lg">Set your price and negotiate with drivers</p>
            </div>
            <div className="text-center p-8 rounded-2xl bg-gradient-to-br from-purple-50 to-purple-100">
              <div className="text-6xl mb-4">🚗</div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">3. Travel</h3>
              <p className="text-gray-700 text-lg">Enjoy your ride safely to your destination</p>
            </div>
          </div>
        </div>
      </section>

      {/* Passengers */}
      <section className="py-20 bg-gradient-to-br from-blue-50 to-indigo-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <div className="text-6xl mb-6">👥</div>
              <h2 className="text-4xl font-bold text-gray-900 mb-4">For Passengers</h2>
              <p className="text-xl text-gray-600 mb-8">Travel smart, pay less</p>
              <div className="space-y-4 mb-8">
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-6 h-6 text-[#15B46A]" />
                  <span className="text-gray-700 text-lg">Negotiate your fare</span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-6 h-6 text-[#15B46A]" />
                  <span className="text-gray-700 text-lg">Track your ride in real-time</span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-6 h-6 text-[#15B46A]" />
                  <span className="text-gray-700 text-lg">Multiple payment options</span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-6 h-6 text-[#15B46A]" />
                  <span className="text-gray-700 text-lg">Rate your driver</span>
                </div>
              </div>
              <Button
                size="lg"
                className="bg-[#15B46A] hover:bg-[#0F9456] text-white px-8 py-6"
                onClick={() => window.open("https://wa.me/14707484747?text=Hello%20JoltCab,%20I%20need%20a%20ride", "_blank")}
              >
                Start Riding
              </Button>
            </div>
            <div className="relative">
              <div className="aspect-square bg-gradient-to-br from-[#15B46A] to-[#0F9456] rounded-3xl flex items-center justify-center text-white text-9xl shadow-2xl">
                🚖
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Drivers */}
      <section id="drivers" className="py-20 bg-gradient-to-br from-green-50 to-emerald-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="relative order-2 md:order-1">
              <div className="aspect-square bg-gradient-to-br from-gray-900 to-gray-700 rounded-3xl flex items-center justify-center text-white text-9xl shadow-2xl">
                🚗
              </div>
            </div>
            <div className="order-1 md:order-2">
              <div className="text-6xl mb-6">👨‍✈️</div>
              <h2 className="text-4xl font-bold text-gray-900 mb-4">Drive with JoltCab</h2>
              <p className="text-xl text-gray-600 mb-8">Earn more, keep more. Be your own boss.</p>
              <div className="space-y-4 mb-8">
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-6 h-6 text-[#15B46A]" />
                  <span className="text-gray-700 text-lg">Flexible schedule</span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-6 h-6 text-[#15B46A]" />
                  <span className="text-gray-700 text-lg">Higher earnings</span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-6 h-6 text-[#15B46A]" />
                  <span className="text-gray-700 text-lg">Weekly payouts</span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-6 h-6 text-[#15B46A]" />
                  <span className="text-gray-700 text-lg">24/7 support</span>
                </div>
              </div>
              <Button
                size="lg"
                className="bg-gray-900 hover:bg-gray-800 text-white px-8 py-6"
                onClick={() => window.location.href = createPageUrl("DriverRegister")}
              >
                Become a Driver
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Business */}
      <section id="business" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Business Solutions</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            <div 
              className="text-center p-8 rounded-2xl bg-gradient-to-br from-purple-50 to-purple-100 cursor-pointer hover:shadow-xl transition-all"
              onClick={() => window.location.href = createPageUrl("CorporateRegister")}
            >
              <div className="text-6xl mb-6">💼</div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">Corporate</h3>
              <p className="text-gray-700">Manage employee transportation efficiently</p>
            </div>
            <div 
              className="text-center p-8 rounded-2xl bg-gradient-to-br from-orange-50 to-orange-100 cursor-pointer hover:shadow-xl transition-all"
              onClick={() => window.location.href = createPageUrl("HotelRegister")}
            >
              <div className="text-6xl mb-6">🏨</div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">Hotels</h3>
              <p className="text-gray-700">Provide premium transport for your guests</p>
            </div>
            <div 
              className="text-center p-8 rounded-2xl bg-gradient-to-br from-blue-50 to-blue-100 cursor-pointer hover:shadow-xl transition-all"
              onClick={() => window.location.href = createPageUrl("DispatcherRegister")}
            >
              <div className="text-6xl mb-6">📡</div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">Dispatchers</h3>
              <p className="text-gray-700">Coordinate rides and earn commissions</p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">What Our Users Say</h2>
            <p className="text-xl text-gray-600">Real reviews from real people</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white p-6 rounded-xl shadow-lg">
              <div className="flex items-center gap-4 mb-4">
                <div className="text-5xl">👩‍💼</div>
                <div>
                  <div className="font-bold text-gray-900">María González</div>
                  <div className="text-sm text-gray-600">Regular User</div>
                </div>
              </div>
              <div className="flex gap-1 mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                ))}
              </div>
              <p className="text-gray-700 italic">"JoltCab me ayuda a ahorrar dinero en mis viajes diarios. ¡Puedo negociar el precio!"</p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-lg">
              <div className="flex items-center gap-4 mb-4">
                <div className="text-5xl">👨‍✈️</div>
                <div>
                  <div className="font-bold text-gray-900">John Smith</div>
                  <div className="text-sm text-gray-600">Driver</div>
                </div>
              </div>
              <div className="flex gap-1 mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                ))}
              </div>
              <p className="text-gray-700 italic">"Gano más con JoltCab que con otras apps. ¡Y tengo control total de mis tarifas!"</p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-lg">
              <div className="flex items-center gap-4 mb-4">
                <div className="text-5xl">👔</div>
                <div>
                  <div className="font-bold text-gray-900">Carlos Ruiz</div>
                  <div className="text-sm text-gray-600">Corporate Client</div>
                </div>
              </div>
              <div className="flex gap-1 mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                ))}
              </div>
              <p className="text-gray-700 italic">"Gestionar el transporte de nuestros empleados nunca fue tan fácil."</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-r from-[#15B46A] to-[#0F9456] text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Ready to Start Your Journey?
          </h2>
          <p className="text-xl mb-10">
            Join thousands of happy users and drivers on JoltCab
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              size="lg"
              className="bg-white text-[#15B46A] hover:bg-gray-100 px-10 py-6 text-lg"
              onClick={() => window.open("https://wa.me/14707484747?text=Hello%20JoltCab,%20I%20need%20a%20ride", "_blank")}
            >
              <MessageCircle className="w-6 h-6 mr-3" />
              Request a Ride Now
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="border-2 border-white text-white hover:bg-white hover:text-[#15B46A] px-10 py-6 text-lg"
              onClick={() => window.location.href = createPageUrl("DriverRegister")}
            >
              <Car className="w-6 h-6 mr-3" />
              Become a Driver
            </Button>
          </div>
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
                <li><a href="#features" className="hover:text-white">Features</a></li>
                <li><a href={createPageUrl("DriverRegister")} className="hover:text-white">Become a Driver</a></li>
                <li><a href={createPageUrl("Blog")} className="hover:text-white">Blog</a></li>
                <li><a href="#business" className="hover:text-white">Business</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4">Contact</h4>
              <div className="space-y-2 text-gray-400">
                <p>WhatsApp: +1 470 748 4747</p>
                <p>Email: info@joltcab.com</p>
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