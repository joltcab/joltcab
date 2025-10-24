import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { motion } from "framer-motion";
import { createPageUrl } from "@/utils";

export default function PassengerAuth() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const userData = await base44.auth.me();
      if (userData) {
        // Already logged in, redirect to dashboard
        if (userData.role === 'user') {
          window.location.href = createPageUrl("UserDashboard");
        } else {
          // Wrong role, logout and show login
          await base44.auth.logout();
          setUser(null);
          setLoading(false);
        }
      } else {
        setUser(null);
        setLoading(false);
      }
    } catch (error) {
      setUser(null);
      setLoading(false);
    }
  };

  const handleLogin = () => {
    // Redirect to Base44 login with return URL
    base44.auth.redirectToLogin(createPageUrl("UserDashboard"));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[#15B46A] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        {/* Back Button */}
        <Button
          variant="ghost"
          className="mb-4"
          onClick={() => window.location.href = createPageUrl("Register")}
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Registration Options
        </Button>

        {/* Logo */}
        <div className="text-center mb-8">
          <img
            src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68f7eae9d9887c2ac98e6d49/870b77da8_LogoAppjolt26.png"
            alt="JoltCab"
            className="h-20 w-20 mx-auto rounded-2xl shadow-lg mb-4"
          />
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Passenger Sign Up</h1>
          <p className="text-gray-600">Start booking rides with JoltCab</p>
        </div>

        {/* Auth Card */}
        <div className="bg-white rounded-2xl shadow-2xl p-8 border-2 border-blue-100">
          <div className="text-center space-y-6">
            <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center mx-auto shadow-lg">
              <span className="text-4xl">👤</span>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Welcome to JoltCab!</h2>
              <p className="text-gray-600">
                Click below to sign up or log in to your passenger account
              </p>
            </div>

            <Button
              size="lg"
              className="w-full h-14 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-semibold text-lg shadow-lg"
              onClick={handleLogin}
            >
              Continue to Sign Up / Login
            </Button>

            <div className="pt-6 border-t border-gray-200">
              <p className="text-sm text-gray-500">
                By continuing, you agree to JoltCab's Terms of Service and Privacy Policy
              </p>
            </div>
          </div>
        </div>

        {/* Benefits */}
        <div className="mt-8 grid grid-cols-3 gap-4">
          <div className="text-center">
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-2">
              <span className="text-2xl">💰</span>
            </div>
            <p className="text-xs text-gray-600 font-medium">Fair Prices</p>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-2">
              <span className="text-2xl">🛡️</span>
            </div>
            <p className="text-xs text-gray-600 font-medium">Safe Trips</p>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-2">
              <span className="text-2xl">⚡</span>
            </div>
            <p className="text-xs text-gray-600 font-medium">Fast Service</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}