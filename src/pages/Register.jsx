import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Users, Car, Briefcase, Hotel, Radio, ArrowRight, LogIn } from "lucide-react";
import { motion } from "framer-motion";
import { createPageUrl } from "@/utils";
import { base44 } from "@/api/base44Client";

export default function Register() {
  const userTypes = [
    {
      id: "user",
      title: "Passenger",
      description: "Book rides and travel with ease",
      icon: Users,
      color: "from-blue-500 to-blue-600",
      route: "PassengerAuth"
    },
    {
      id: "driver",
      title: "Driver",
      description: "Earn money driving with JoltCab",
      icon: Car,
      color: "from-green-500 to-green-600",
      route: "DriverRegister"
    },
    {
      id: "corporate",
      title: "Corporate",
      description: "Manage company transportation",
      icon: Briefcase,
      color: "from-purple-500 to-purple-600",
      route: "CorporateRegister"
    },
    {
      id: "hotel",
      title: "Hotel",
      description: "Provide rides for your guests",
      icon: Hotel,
      color: "from-orange-500 to-orange-600",
      route: "HotelRegister"
    },
    {
      id: "dispatcher",
      title: "Dispatcher",
      description: "Dispatch and coordinate rides",
      icon: Radio,
      color: "from-red-500 to-red-600",
      route: "DispatcherRegister"
    }
  ];

  const handleLogin = () => {
    // Usar el login integrado de Base44
    base44.auth.redirectToLogin(window.location.pathname);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-gray-100 to-gray-200 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <img
            src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68f7eae9d9887c2ac98e6d49/870b77da8_LogoAppjolt26.png"
            alt="JoltCab"
            className="h-20 w-20 mx-auto rounded-2xl shadow-lg mb-6"
          />
          <h1 className="text-4xl font-bold text-gray-900 mb-3">
            Join JoltCab Today
          </h1>
          <p className="text-xl text-gray-600">
            Choose how you want to get started
          </p>
        </motion.div>

        {/* User Type Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {userTypes.map((type, index) => {
            const Icon = type.icon;
            return (
              <motion.div
                key={type.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="hover:shadow-2xl transition-all cursor-pointer group h-full border-2 hover:border-[#15B46A]">
                  <CardContent className="p-6">
                    <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${type.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-lg`}>
                      <Icon className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">
                      {type.title}
                    </h3>
                    <p className="text-gray-600 mb-6">
                      {type.description}
                    </p>
                    <Button
                      className={`w-full bg-gradient-to-r ${type.color} hover:opacity-90 text-white font-semibold shadow-lg`}
                      onClick={() => window.location.href = createPageUrl(type.route)}
                    >
                      Get Started
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>

        {/* Already have account */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-center space-y-4"
        >
          <div className="bg-white rounded-2xl p-6 shadow-lg inline-block">
            <p className="text-gray-600 mb-4 text-lg">
              Already have an account?
            </p>
            <Button
              size="lg"
              className="bg-gradient-to-r from-gray-800 to-gray-900 hover:from-gray-900 hover:to-black text-white font-semibold shadow-lg"
              onClick={handleLogin}
            >
              <LogIn className="w-5 h-5 mr-2" />
              Sign In
            </Button>
          </div>
        </motion.div>

        {/* Back to Home */}
        <div className="text-center mt-8">
          <button
            onClick={() => window.location.href = createPageUrl("Home")}
            className="text-gray-600 hover:text-gray-900 text-sm font-medium"
          >
            ← Back to Home
          </button>
        </div>
      </div>
    </div>
  );
}