import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { createPageUrl } from "@/utils";

export default function PassengerAuth() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const user = await base44.auth.me();
      if (user && user.role === 'user') {
        window.location.href = createPageUrl("UserDashboard");
      } else {
        setLoading(false);
      }
    } catch (error) {
      setLoading(false);
    }
  };

  const handleLogin = () => {
    // Usar el sistema de login nativo de base44
    base44.auth.redirectToLogin(createPageUrl("UserDashboard"));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
        <Loader2 className="w-12 h-12 text-[#15B46A] animate-spin" />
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
        <Button
          variant="ghost"
          className="mb-4"
          onClick={() => window.location.href = createPageUrl("Home")}
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Home
        </Button>

        <div className="text-center mb-8">
          <img
            src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68f7eae9d9887c2ac98e6d49/870b77da8_LogoAppjolt26.png"
            alt="JoltCab"
            className="h-20 w-20 mx-auto rounded-2xl shadow-lg mb-4"
          />
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Passenger Sign In</h1>
          <p className="text-gray-600">Start booking rides with JoltCab</p>
        </div>

        <div className="bg-white rounded-2xl shadow-2xl p-8 border-2 border-blue-100">
          <div className="text-center space-y-6">
            <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center mx-auto shadow-lg">
              <span className="text-4xl">👤</span>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Welcome!</h2>
              <p className="text-gray-600">
                Click below to sign in or create your account
              </p>
            </div>

            <Button
              size="lg"
              className="w-full h-14 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-semibold text-lg shadow-lg"
              onClick={handleLogin}
            >
              Continue to Sign In
            </Button>

            <div className="pt-6 border-t border-gray-200">
              <p className="text-sm text-gray-500">
                By continuing, you agree to JoltCab's Terms of Service and Privacy Policy
              </p>
            </div>
          </div>
        </div>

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