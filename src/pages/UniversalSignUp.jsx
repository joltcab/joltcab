import React, { useState } from "react";
import { createPageUrl } from "@/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { User, Car, Building2, Users } from "lucide-react";
import PassengerSignUpForm from "../components/auth/PassengerSignUpForm";
import DriverSignUpForm from "../components/auth/DriverSignUpForm";
import CorporateSignUpForm from "../components/auth/CorporateSignUpForm";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function UniversalSignUp() {
  const [activeTab, setActiveTab] = useState("passenger");

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl shadow-2xl">
        <CardHeader className="text-center pb-6">
          <CardTitle className="text-3xl font-bold text-gray-900">
            Create Your JoltCab Account
          </CardTitle>
          <p className="text-gray-600 mt-2">Choose your account type to get started</p>
        </CardHeader>

        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-4 mb-8">
              <TabsTrigger value="passenger" className="flex items-center gap-2">
                <User className="w-4 h-4" />
                <span className="hidden sm:inline">Passenger</span>
              </TabsTrigger>
              <TabsTrigger value="driver" className="flex items-center gap-2">
                <Car className="w-4 h-4" />
                <span className="hidden sm:inline">Driver</span>
              </TabsTrigger>
              <TabsTrigger value="corporate" className="flex items-center gap-2">
                <Building2 className="w-4 h-4" />
                <span className="hidden sm:inline">Corporate</span>
              </TabsTrigger>
              <TabsTrigger value="partner" className="flex items-center gap-2">
                <Users className="w-4 h-4" />
                <span className="hidden sm:inline">Partner</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="passenger">
              <div className="mb-4">
                <Alert className="bg-blue-50 border-blue-200">
                  <AlertDescription className="text-blue-800">
                    <strong>👥 Passenger Account:</strong> Book rides, track drivers, and manage your trips easily.
                  </AlertDescription>
                </Alert>
              </div>
              <PassengerSignUpForm />
            </TabsContent>

            <TabsContent value="driver">
              <div className="mb-4">
                <Alert className="bg-green-50 border-green-200">
                  <AlertDescription className="text-green-800">
                    <strong>🚗 Driver Account:</strong> Drive and earn on your schedule with fair pricing and flexible hours.
                  </AlertDescription>
                </Alert>
              </div>
              <DriverSignUpForm />
            </TabsContent>

            <TabsContent value="corporate">
              <div className="mb-4">
                <Alert className="bg-purple-50 border-purple-200">
                  <AlertDescription className="text-purple-800">
                    <strong>🏢 Corporate Account:</strong> Manage employee transportation with centralized billing and reporting.
                  </AlertDescription>
                </Alert>
              </div>
              <CorporateSignUpForm />
            </TabsContent>

            <TabsContent value="partner">
              <div className="mb-4">
                <Alert className="bg-orange-50 border-orange-200">
                  <AlertDescription className="text-orange-800">
                    <strong>🤝 Partner Account:</strong> Manage your fleet of drivers and vehicles with partner tools.
                  </AlertDescription>
                </Alert>
              </div>
              <CorporateSignUpForm isPartner={true} />
            </TabsContent>
          </Tabs>

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              Already have an account?{' '}
              <a 
                href={createPageUrl("UniversalLogin")} 
                className="text-[#15B46A] hover:text-[#0F9456] font-semibold"
              >
                Sign In
              </a>
            </p>
          </div>

          <div className="mt-4 text-center">
            <a 
              href={createPageUrl("Home")} 
              className="text-sm text-gray-500 hover:text-gray-700"
            >
              ← Back to Home
            </a>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}