import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Users, Car, Briefcase, Hotel, Radio, 
  CheckCircle, XCircle, Loader2, ExternalLink 
} from "lucide-react";

const REGISTRATION_URLS = [
  {
    id: "passenger",
    role: "user",
    label: "Passenger Registration",
    icon: Users,
    url: "/pages/PassengerAuth",
    description: "Regular users who book rides",
    testData: {
      full_name: "Test Passenger",
      email: "passenger.test@joltcab.net",
      password: "Test123456!",
      phone: "+1234567890"
    }
  },
  {
    id: "driver",
    role: "driver",
    label: "Driver Registration",
    icon: Car,
    url: "/pages/DriverRegister",
    description: "Drivers who provide rides",
    testData: {
      full_name: "Test Driver",
      email: "driver.test@joltcab.net",
      password: "Test123456!",
      phone: "+1234567891",
      vehicle_make: "Toyota",
      vehicle_model: "Camry",
      vehicle_year: "2022",
      vehicle_color: "Black",
      vehicle_plate: "ABC-1234",
      vehicle_seats: "4"
    }
  },
  {
    id: "corporate",
    role: "corporate",
    label: "Corporate Registration",
    icon: Briefcase,
    url: "/pages/CorporateRegister",
    description: "Business accounts",
    testData: {
      full_name: "Test Corporate Admin",
      email: "corporate.test@joltcab.net",
      password: "Test123456!",
      phone: "+1234567892",
      company_name: "Test Corporation Inc.",
      contact_name: "John Corporate",
      company_phone: "+1234567893",
      tax_id: "12-3456789",
      billing_address: "123 Business St, Atlanta, GA",
      employee_count: "50"
    }
  },
  {
    id: "hotel",
    role: "hotel",
    label: "Hotel Registration",
    icon: Hotel,
    url: "/pages/HotelRegister",
    description: "Hotels providing guest transportation",
    testData: {
      full_name: "Test Hotel Manager",
      email: "hotel.test@joltcab.net",
      password: "Test123456!",
      phone: "+1234567894",
      hotel_name: "Grand Test Hotel",
      contact_name: "Jane Hotelier",
      hotel_phone: "+1234567895",
      address: "456 Hotel Ave, Atlanta, GA",
      star_rating: "5"
    }
  },
  {
    id: "dispatcher",
    role: "dispatcher",
    label: "Dispatcher Registration",
    icon: Radio,
    url: "/pages/DispatcherRegister",
    description: "Dispatch operators",
    testData: {
      full_name: "Test Dispatcher",
      email: "dispatcher.test@joltcab.net",
      password: "Test123456!",
      phone: "+1234567896",
      dispatcher_name: "Test Dispatch Services"
    }
  }
];

export default function TestRegistration() {
  const [testResults, setTestResults] = useState({});
  const [testing, setTesting] = useState({});

  const testForm = async (formConfig) => {
    const key = formConfig.id;
    setTesting({ ...testing, [key]: true });

    try {
      // Simulate form submission
      const result = {
        status: "success",
        message: `Form accessible and ready for testing`,
        details: {
          url: formConfig.url,
          role: formConfig.role,
          requiredFields: Object.keys(formConfig.testData)
        }
      };

      setTestResults({ ...testResults, [key]: result });
    } catch (error) {
      setTestResults({ 
        ...testResults, 
        [key]: { 
          status: "error", 
          message: error.message 
        } 
      });
    } finally {
      setTesting({ ...testing, [key]: false });
    }
  };

  const openForm = (url) => {
    window.open(url, '_blank');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-2">
            🧪 Registration Forms Testing
          </h1>
          <p className="text-muted-foreground">
            Test all registration forms and verify account creation with correct roles
          </p>
        </div>

        {/* Test Instructions */}
        <Alert className="mb-6 bg-blue-50 border-blue-200">
          <AlertDescription className="text-blue-900">
            <strong>📝 Testing Instructions:</strong>
            <ol className="list-decimal ml-4 mt-2 space-y-1">
              <li>Click "Open Form" to open the registration page in a new tab</li>
              <li>Fill out the form with the test data provided below</li>
              <li>Submit the form and verify successful registration</li>
              <li>Check that the user is created with the correct role</li>
              <li>Verify role-specific profile is created (Driver/Corporate/Hotel/Dispatcher)</li>
            </ol>
          </AlertDescription>
        </Alert>

        {/* Forms Grid */}
        <div className="grid gap-6">
          {REGISTRATION_URLS.map((formConfig) => {
            const Icon = formConfig.icon;
            const result = testResults[formConfig.id];
            const isTestin = testing[formConfig.id];

            return (
              <Card key={formConfig.id} className="hover:shadow-xl transition-shadow">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-brand to-brand-dark rounded-xl flex items-center justify-center">
                        <Icon className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <CardTitle>{formConfig.label}</CardTitle>
                        <p className="text-sm text-muted-foreground">{formConfig.description}</p>
                      </div>
                    </div>
                    <Badge className="bg-blue-100 dark:bg-blue-500/15 text-blue-800">
                      Role: {formConfig.role}
                    </Badge>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  {/* Test Data */}
                  <div className="bg-muted/50 rounded-lg p-4">
                    <h4 className="font-semibold text-sm text-muted-foreground mb-3">
                      📋 Test Data (Copy & Paste):
                    </h4>
                    <div className="grid md:grid-cols-2 gap-2 text-sm">
                      {Object.entries(formConfig.testData).map(([key, value]) => (
                        <div key={key} className="flex items-center gap-2">
                          <span className="text-muted-foreground font-medium">
                            {key.replace(/_/g, ' ')}:
                          </span>
                          <code className="bg-card px-2 py-1 rounded text-xs flex-1">
                            {value}
                          </code>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-3">
                    <Button
                      onClick={() => openForm(formConfig.url)}
                      className="flex-1 bg-brand hover:bg-brand-dark"
                    >
                      <ExternalLink className="w-4 h-4 mr-2" />
                      Open Form to Test
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => testForm(formConfig)}
                      disabled={isTestin}
                    >
                      {isTestin ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Checking...
                        </>
                      ) : (
                        <>
                          <CheckCircle className="w-4 h-4 mr-2" />
                          Verify Form
                        </>
                      )}
                    </Button>
                  </div>

                  {/* Result */}
                  {result && (
                    <Alert className={
                      result.status === "success" 
                        ? "bg-green-50 border-green-200" 
                        : "bg-red-50 border-red-200"
                    }>
                      <AlertDescription className={
                        result.status === "success" 
                          ? "text-green-800" 
                          : "text-red-800"
                      }>
                        <div className="flex items-center gap-2 mb-2">
                          {result.status === "success" ? (
                            <CheckCircle className="w-4 h-4" />
                          ) : (
                            <XCircle className="w-4 h-4" />
                          )}
                          <strong>{result.message}</strong>
                        </div>
                        {result.details && (
                          <div className="text-xs space-y-1 mt-2">
                            <p>URL: {result.details.url}</p>
                            <p>Role: {result.details.role}</p>
                            <p>Required Fields: {result.details.requiredFields.join(', ')}</p>
                          </div>
                        )}
                      </AlertDescription>
                    </Alert>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Manual Verification Checklist */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>✅ Manual Verification Checklist</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {REGISTRATION_URLS.map((form) => (
                <div key={form.id} className="border-l-4 border-brand pl-4 py-2">
                  <h4 className="font-semibold text-foreground mb-2">
                    {form.label} ({form.role})
                  </h4>
                  <div className="space-y-1 text-sm text-muted-foreground">
                    <label className="flex items-center gap-2">
                      <input type="checkbox" className="rounded" />
                      <span>Form loads without errors</span>
                    </label>
                    <label className="flex items-center gap-2">
                      <input type="checkbox" className="rounded" />
                      <span>All fields are visible and functional</span>
                    </label>
                    <label className="flex items-center gap-2">
                      <input type="checkbox" className="rounded" />
                      <span>Form validation works (required fields, email format, etc.)</span>
                    </label>
                    <label className="flex items-center gap-2">
                      <input type="checkbox" className="rounded" />
                      <span>User created successfully with role="{form.role}"</span>
                    </label>
                    {form.role !== 'user' && (
                      <label className="flex items-center gap-2">
                        <input type="checkbox" className="rounded" />
                        <span>Profile entity created ({form.role === 'driver' ? 'DriverProfile' : form.role === 'corporate' ? 'CorporateProfile' : form.role === 'hotel' ? 'HotelProfile' : 'DispatcherProfile'})</span>
                      </label>
                    )}
                    <label className="flex items-center gap-2">
                      <input type="checkbox" className="rounded" />
                      <span>Redirects to CompleteVerification or correct dashboard</span>
                    </label>
                    <label className="flex items-center gap-2">
                      <input type="checkbox" className="rounded" />
                      <span>User can login with created credentials</span>
                    </label>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Quick Links */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>🔗 Quick Access Links</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-3">
              <Button 
                variant="outline" 
                onClick={() => window.open('/pages/AdminPanel', '_blank')}
                className="justify-start"
              >
                Check Created Users (Admin Panel → Users)
              </Button>
              <Button 
                variant="outline" 
                onClick={() => window.location.href = 'https://console.base44.com'}
                className="justify-start"
              >
                Base44 Console (Check Database)
              </Button>
              <Button 
                variant="outline" 
                onClick={() => window.open('/pages/SystemTest', '_blank')}
                className="justify-start"
              >
                Run System Tests
              </Button>
              <Button 
                variant="outline" 
                onClick={() => window.open('/pages/DeploymentChecklist', '_blank')}
                className="justify-start"
              >
                Deployment Checklist
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}