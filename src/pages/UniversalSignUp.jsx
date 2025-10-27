import React, { useState } from "react";
import { createPageUrl } from "@/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { User, Car, Building2, Users, ChevronDown } from "lucide-react";
import PassengerSignUpForm from "../components/auth/PassengerSignUpForm";
import DriverSignUpForm from "../components/auth/DriverSignUpForm";
import CorporateSignUpForm from "../components/auth/CorporateSignUpForm";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { motion, AnimatePresence } from "framer-motion";

const accountTypes = [
  {
    value: "passenger",
    label: "Passenger / User",
    icon: User,
    color: "from-blue-500 to-blue-600",
    description: "Book rides, track drivers, and manage your trips easily.",
    benefits: ["🚗 Easy booking", "📍 Live tracking", "💳 Multiple payment options"]
  },
  {
    value: "driver",
    label: "Driver / Provider",
    icon: Car,
    color: "from-green-500 to-green-600",
    description: "Drive and earn on your schedule with fair pricing.",
    benefits: ["💰 Higher earnings", "⏰ Flexible schedule", "📊 Real-time dashboard"]
  },
  {
    value: "partner",
    label: "Partner / Fleet Owner",
    icon: Users,
    color: "from-orange-500 to-orange-600",
    description: "Manage your fleet of drivers and vehicles.",
    benefits: ["👥 Fleet management", "💼 Business tools", "📈 Analytics & reports"]
  },
  {
    value: "corporate",
    label: "Corporate / Business",
    icon: Building2,
    color: "from-purple-500 to-purple-600",
    description: "Centralized billing and employee transportation.",
    benefits: ["🏢 Centralized billing", "📊 Detailed reports", "👔 Dedicated support"]
  }
];

export default function UniversalSignUp() {
  const [selectedType, setSelectedType] = useState("");

  const currentType = accountTypes.find(t => t.value === selectedType);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4 py-12">
      <Card className="w-full max-w-2xl shadow-2xl">
        <CardHeader className="text-center pb-6">
          <CardTitle className="text-3xl font-bold text-gray-900 mb-2">
            Join JoltCab Today
          </CardTitle>
          <p className="text-gray-600">Choose your account type to get started</p>
        </CardHeader>

        <CardContent>
          {/* Elegant Dropdown Selector */}
          <div className="mb-8">
            <label className="block text-sm font-semibold text-gray-700 mb-3">
              I want to sign up as:
            </label>
            
            <Select value={selectedType} onValueChange={setSelectedType}>
              <SelectTrigger className="w-full h-16 text-lg border-2 hover:border-[#15B46A] transition-colors">
                <SelectValue placeholder="Select your account type..." />
              </SelectTrigger>
              <SelectContent className="w-full">
                {accountTypes.map((type) => {
                  const Icon = type.icon;
                  return (
                    <SelectItem 
                      key={type.value} 
                      value={type.value}
                      className="py-4 cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${type.color} flex items-center justify-center flex-shrink-0`}>
                          <Icon className="w-5 h-5 text-white" />
                        </div>
                        <div className="text-left">
                          <p className="font-semibold text-gray-900">{type.label}</p>
                          <p className="text-xs text-gray-500">{type.description}</p>
                        </div>
                      </div>
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
          </div>

          {/* Benefits Preview */}
          <AnimatePresence mode="wait">
            {currentType && (
              <motion.div
                key={selectedType}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                <Alert className={`mb-6 bg-gradient-to-r ${currentType.color} text-white border-0`}>
                  <AlertDescription>
                    <div className="flex items-start gap-3">
                      {React.createElement(currentType.icon, { className: "w-6 h-6 flex-shrink-0 mt-0.5" })}
                      <div>
                        <p className="font-semibold mb-2">{currentType.label} Benefits:</p>
                        <ul className="space-y-1">
                          {currentType.benefits.map((benefit, idx) => (
                            <li key={idx} className="text-sm text-white/90">{benefit}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </AlertDescription>
                </Alert>

                {/* Form Content */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.2 }}
                >
                  {selectedType === "passenger" && <PassengerSignUpForm />}
                  {selectedType === "driver" && <DriverSignUpForm />}
                  {selectedType === "partner" && <CorporateSignUpForm isPartner={true} />}
                  {selectedType === "corporate" && <CorporateSignUpForm />}
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Empty State */}
          {!selectedType && (
            <div className="py-12 text-center">
              <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <ChevronDown className="w-12 h-12 text-gray-400 animate-bounce" />
              </div>
              <p className="text-gray-500 text-lg">Please select your account type above</p>
            </div>
          )}

          {/* Footer Links */}
          <div className="mt-8 pt-6 border-t border-gray-200">
            <p className="text-sm text-gray-600 text-center">
              Already have an account?{' '}
              <a 
                href={createPageUrl("UniversalLogin")} 
                className="text-[#15B46A] hover:text-[#0F9456] font-semibold"
              >
                Sign In
              </a>
            </p>
            <div className="mt-3 text-center">
              <a 
                href={createPageUrl("Home")} 
                className="text-sm text-gray-500 hover:text-gray-700"
              >
                ← Back to Home
              </a>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}