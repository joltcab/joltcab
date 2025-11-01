import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { createPageUrl } from "@/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Users, Car, Briefcase, Hotel, Radio, ArrowRight, 
  CheckCircle, Handshake, Mail
} from "lucide-react";
import { motion } from "framer-motion";

export default function Register() {
  const [selectedRole, setSelectedRole] = useState(null);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const user = await base44.auth.me();
      if (user) {
        redirectToDashboard(user.role);
      }
    } catch (error) {
      // Not logged in
    }
  };

  const redirectToDashboard = (role) => {
    const dashboards = {
      user: "UserDashboard",
      driver: "DriverDashboard",
      corporate: "CorporateDashboard",
      hotel: "HotelDashboard",
      dispatcher: "DispatcherDashboard",
      partner: "PartnerDashboard",
      admin: "AdminPanel"
    };
    window.location.href = createPageUrl(dashboards[role] || "UserDashboard");
  };

  const userTypes = [
    {
      id: "user",
      title: "Passenger",
      description: "Book rides and travel with ease",
      icon: Users,
      color: "from-blue-500 to-blue-600",
      bgColor: "bg-blue-50",
      borderColor: "border-blue-200",
      features: ["Fair pricing", "Safe trips", "24/7 support"]
    },
    {
      id: "driver",
      title: "Driver",
      description: "Earn money driving with JoltCab",
      icon: Car,
      color: "from-green-500 to-green-600",
      bgColor: "bg-green-50",
      borderColor: "border-green-200",
      features: ["Higher earnings", "Flexible hours", "Instant payouts"]
    },
    {
      id: "corporate",
      title: "Corporate",
      description: "Manage company transportation",
      icon: Briefcase,
      color: "from-purple-500 to-purple-600",
      bgColor: "bg-purple-50",
      borderColor: "border-purple-200",
      features: ["Centralized billing", "Trip reports", "Priority support"]
    },
    {
      id: "hotel",
      title: "Hotel",
      description: "Provide rides for your guests",
      icon: Hotel,
      color: "from-orange-500 to-orange-600",
      bgColor: "bg-orange-50",
      borderColor: "border-orange-200",
      features: ["Guest satisfaction", "Commission program", "Premium service"]
    },
    {
      id: "dispatcher",
      title: "Dispatcher",
      description: "Dispatch and coordinate rides",
      icon: Radio,
      color: "from-red-500 to-red-600",
      bgColor: "bg-red-50",
      borderColor: "border-red-200",
      features: ["Real-time tracking", "Fleet management", "Revenue reports"]
    },
    {
      id: "partner",
      title: "Partner (Fleet Owner)",
      description: "Manage multiple drivers and vehicles",
      icon: Handshake,
      color: "from-indigo-500 to-indigo-600",
      bgColor: "bg-indigo-50",
      borderColor: "border-indigo-200",
      features: ["Multi-driver management", "Fleet analytics", "Commission control"]
    }
  ];

  if (selectedRole) {
    const currentType = userTypes.find(t => t.id === selectedRole);
    const Icon = currentType.icon;

    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
        <Card className="w-full max-w-md shadow-2xl">
          <CardHeader className="text-center pb-6">
            <div className={`mx-auto w-16 h-16 bg-gradient-to-br ${currentType.color} rounded-full flex items-center justify-center mb-4`}>
              <Icon className="w-8 h-8 text-white" />
            </div>
            <CardTitle className="text-3xl font-bold text-gray-900">
              {currentType.title} Registration
            </CardTitle>
            <p className="text-gray-600 mt-2">Contact us to get started</p>
          </CardHeader>

          <CardContent>
            <Alert className="mb-6 bg-blue-50 border-blue-200">
              <AlertDescription className="text-blue-800">
                <strong>📧 Registration Process:</strong><br/>
                To become a {currentType.title.toLowerCase()}, please contact our admin team. They will set up your account and provide you with access credentials.
              </AlertDescription>
            </Alert>

            <div className="space-y-4">
              <Button 
                size="lg" 
                className={`w-full bg-gradient-to-r ${currentType.color} text-white font-semibold shadow-lg py-6 text-lg`}
                onClick={() => window.location.href = `mailto:admin@joltcab.com?subject=${currentType.title}%20Registration%20Request`}
              >
                <Mail className="w-5 h-5 mr-2" />
                Contact Admin for {currentType.title} Access
              </Button>

              <Button 
                variant="outline"
                size="lg" 
                className="w-full border-2 py-6"
                onClick={() => setSelectedRole(null)}
              >
                Back to Options
              </Button>
            </div>

            <div className="mt-6 text-center">
              <p className="text-gray-600">
                Already have an account?{" "}
                <a 
                  href={createPageUrl("UniversalLogin")} 
                  className="text-[#15B46A] hover:text-[#0F9456] font-semibold"
                >
                  Sign In
                </a>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-gray-100 to-gray-200 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <img
            src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68f7eae9d9887c2ac98e6d49/870b77da3_LogoAppjolt26.png"
            alt="JoltCab"
            className="h-20 w-20 mx-auto rounded-2xl shadow-lg mb-6"
          />
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Join JoltCab Today
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Choose how you want to use JoltCab
          </p>
        </motion.div>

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
                <Card 
                  className={`cursor-pointer transition-all duration-300 hover:shadow-2xl hover:-translate-y-2 border-2 ${type.borderColor} ${type.bgColor}`}
                  onClick={() => setSelectedRole(type.id)}
                >
                  <CardContent className="p-6">
                    <div className={`w-16 h-16 bg-gradient-to-br ${type.color} rounded-2xl flex items-center justify-center mb-4 shadow-lg`}>
                      <Icon className="w-8 h-8 text-white" />
                    </div>
                    
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">
                      {type.title}
                    </h3>
                    
                    <p className="text-gray-600 mb-4">
                      {type.description}
                    </p>

                    <ul className="space-y-2 mb-4">
                      {type.features.map((feature, idx) => (
                        <li key={idx} className="flex items-center gap-2 text-sm text-gray-700">
                          <CheckCircle className="w-4 h-4 text-green-600" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                    
                    <Button 
                      className={`w-full bg-gradient-to-r ${type.color} text-white hover:opacity-90`}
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

        <div className="text-center">
          <p className="text-gray-600 mb-4">
            Already have an account?{" "}
            <a 
              href={createPageUrl("UniversalLogin")} 
              className="text-[#15B46A] hover:text-[#0F9456] font-semibold"
            >
              Sign In
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}