import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";
import { MessageCircle, Download, Shield } from "lucide-react";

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
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-white">
      {/* Admin Link */}
      {showAdminLink && (
        <a
          href={createPageUrl("AdminPanel")}
          className="fixed bottom-8 right-8 z-50 bg-red-600 text-white px-6 py-3 rounded-full shadow-lg hover:shadow-xl transition-all flex items-center gap-2"
        >
          <Shield className="w-5 h-5" />
          Admin Panel
        </a>
      )}

      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-40">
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
                <p className="text-xs text-gray-600">Your Ride, Your Price</p>
              </div>
            </div>
            <nav className="hidden md:flex gap-6">
              <a href="#features" className="text-gray-700 hover:text-[#15B46A] font-medium">Features</a>
              <a href="#drivers" className="text-gray-700 hover:text-[#15B46A] font-medium">Drivers</a>
              <a href={createPageUrl("Blog")} className="text-gray-700 hover:text-[#15B46A] font-medium">Blog</a>
            </nav>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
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
              className="bg-[#15B46A] hover:bg-[#0F9456] text-white px-8 py-6 text-lg rounded-full"
              onClick={() => window.open("https://wa.me/14707484747?text=Hello%20JoltCab,%20I%20need%20a%20ride", "_blank")}
            >
              <MessageCircle className="w-5 h-5 mr-2" />
              Request via WhatsApp
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="border-2 border-gray-900 text-gray-900 hover:bg-gray-900 hover:text-white px-8 py-6 text-lg rounded-full"
            >
              <Download className="w-5 h-5 mr-2" />
              Download App
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="bg-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h3 className="text-4xl font-bold text-center mb-16">How It Works</h3>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center p-8 rounded-2xl bg-gradient-to-br from-blue-50 to-blue-100">
              <div className="text-6xl mb-4">📱</div>
              <h4 className="text-2xl font-bold mb-3">1. Request</h4>
              <p className="text-gray-700">Request a ride via WhatsApp or our app</p>
            </div>
            <div className="text-center p-8 rounded-2xl bg-gradient-to-br from-green-50 to-green-100">
              <div className="text-6xl mb-4">💰</div>
              <h4 className="text-2xl font-bold mb-3">2. Negotiate</h4>
              <p className="text-gray-700">Set your price and negotiate with drivers</p>
            </div>
            <div className="text-center p-8 rounded-2xl bg-gradient-to-br from-purple-50 to-purple-100">
              <div className="text-6xl mb-4">🚗</div>
              <h4 className="text-2xl font-bold mb-3">3. Travel</h4>
              <p className="text-gray-700">Enjoy your ride safely to your destination</p>
            </div>
          </div>
        </div>
      </section>

      {/* Drivers Section */}
      <section id="drivers" className="py-20 bg-gradient-to-br from-gray-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h3 className="text-4xl font-bold mb-4">Drive with JoltCab</h3>
            <p className="text-xl text-gray-600">Earn more, keep more. Be your own boss.</p>
          </div>
          <div className="text-center">
            <Button
              size="lg"
              className="bg-gray-900 hover:bg-gray-800 text-white px-10 py-6 text-lg rounded-full"
              onClick={() => window.location.href = createPageUrl("DriverRegister")}
            >
              Become a Driver
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <img
                  src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68f7eae9d9887c2ac98e6d49/870b77da8_LogoAppjolt26.png"
                  alt="JoltCab"
                  className="h-10 w-10 rounded-lg"
                />
                <span className="text-xl font-bold">JoltCab</span>
              </div>
              <p className="text-gray-400">Your ride, your price</p>
            </div>
            <div>
              <h4 className="font-bold mb-4">Quick Links</h4>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#features" className="hover:text-white">Features</a></li>
                <li><a href={createPageUrl("DriverRegister")} className="hover:text-white">Become a Driver</a></li>
                <li><a href={createPageUrl("Blog")} className="hover:text-white">Blog</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4">Contact</h4>
              <p className="text-gray-400">WhatsApp: +1 470 748 4747</p>
              <p className="text-gray-400">Email: info@joltcab.com</p>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-8 text-center text-gray-400">
            <p>© {new Date().getFullYear()} JoltCab. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}