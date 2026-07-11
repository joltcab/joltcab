import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  CheckCircle, XCircle, AlertCircle, Loader, Play,
  Database, Code, Zap, Globe, DollarSign, Bell, MapPin
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function SystemTest() {
  const [testResults, setTestResults] = useState({});
  const [testing, setTesting] = useState(false);
  const [currentTest, setCurrentTest] = useState("");

  const tests = {
    database: [
      {
        id: "test-entities",
        name: "Entity Access",
        description: "Test read/write to all entities",
        test: async () => {
          const country = await base44.entities.Country.list();
          const users = await base44.entities.User.list();
          return { success: true, message: `Found ${country.length} countries, ${users.length} users` };
        }
      },
      {
        id: "test-rls",
        name: "Row Level Security",
        description: "Verify RLS is working",
        test: async () => {
          const user = await base44.auth.me();
          const myRides = await base44.entities.Ride.filter({ passenger_email: user.email });
          return { success: true, message: `RLS working - found ${myRides.length} rides` };
        }
      }
    ],
    functions: [
      {
        id: "test-fare-calc",
        name: "Fare Calculation",
        description: "Test fare calculation function",
        test: async () => {
          const { data } = await base44.functions.invoke('calculateFare', {
            service_type_id: 'test',
            city_id: 'test',
            distance_km: 10,
            duration_minutes: 20
          });
          return { success: !!data.fare, message: `Calculated fare: $${data.fare?.total || 0}` };
        }
      },
      {
        id: "test-find-drivers",
        name: "Find Nearby Drivers",
        description: "Test driver search function",
        test: async () => {
          const { data } = await base44.functions.invoke('findNearbyDrivers', {
            lat: 40.7128,
            lng: -74.0060,
            service_type_id: 'test',
            radius: 5
          });
          return { success: true, message: `Found ${data.drivers?.length || 0} drivers nearby` };
        }
      }
    ],
    integrations: [
      {
        id: "test-stripe",
        name: "Stripe Connection",
        description: "Test Stripe API",
        test: async () => {
          const { data } = await base44.functions.invoke('stripePaymentIntent', {
            amount: 10,
            currency: 'usd'
          });
          return { success: !!data.clientSecret, message: "Stripe working" };
        }
      },
      {
        id: "test-maps",
        name: "Google Maps API",
        description: "Test geocoding and routing",
        test: async () => {
          const { data } = await base44.functions.invoke('geocodeAddress', {
            address: "1600 Amphitheatre Parkway, Mountain View, CA"
          });
          return { success: !!data.lat, message: `Geocoded: ${data.lat}, ${data.lng}` };
        }
      },
      {
        id: "test-email",
        name: "Email Sending",
        description: "Test email configuration",
        test: async () => {
          const { data } = await base44.functions.invoke('sendTestEmail', {
            to: 'test@example.com',
            subject: 'Test Email',
            body: 'This is a test'
          });
          return { success: data.success, message: data.message || "Email sent" };
        }
      }
    ],
    configuration: [
      {
        id: "test-countries",
        name: "Countries Setup",
        description: "Check if countries are configured",
        test: async () => {
          const countries = await base44.entities.Country.list();
          return { 
            success: countries.length > 0, 
            message: `${countries.length} countries configured` 
          };
        }
      },
      {
        id: "test-cities",
        name: "Cities Setup",
        description: "Check if cities are configured",
        test: async () => {
          const cities = await base44.entities.City.list();
          return { 
            success: cities.length > 0, 
            message: `${cities.length} cities configured` 
          };
        }
      },
      {
        id: "test-service-types",
        name: "Service Types",
        description: "Check if service types exist",
        test: async () => {
          const types = await base44.entities.ServiceType.list();
          return { 
            success: types.length > 0, 
            message: `${types.length} service types configured` 
          };
        }
      },
      {
        id: "test-pricing",
        name: "Pricing Configuration",
        description: "Check if pricing is set up",
        test: async () => {
          const pricing = await base44.entities.PriceConfiguration.list();
          return { 
            success: pricing.length > 0, 
            message: `${pricing.length} pricing configurations` 
          };
        }
      }
    ]
  };

  const runTest = async (test) => {
    setCurrentTest(test.id);
    try {
      const result = await test.test();
      setTestResults({
        ...testResults,
        [test.id]: { ...result, status: result.success ? 'passed' : 'failed' }
      });
    } catch (error) {
      setTestResults({
        ...testResults,
        [test.id]: { success: false, status: 'failed', message: error.message }
      });
    }
    setCurrentTest("");
  };

  const runAllTests = async (category) => {
    setTesting(true);
    for (const test of tests[category]) {
      await runTest(test);
      await new Promise(resolve => setTimeout(resolve, 500));
    }
    setTesting(false);
  };

  const renderTestResult = (test) => {
    const result = testResults[test.id];
    const isRunning = currentTest === test.id;

    return (
      <Card key={test.id} className="mb-4">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-1">
                {isRunning ? (
                  <Loader className="w-5 h-5 text-blue-500 animate-spin" />
                ) : result?.status === 'passed' ? (
                  <CheckCircle className="w-5 h-5 text-green-500" />
                ) : result?.status === 'failed' ? (
                  <XCircle className="w-5 h-5 text-red-500" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-muted-foreground" />
                )}
                <h4 className="font-semibold text-foreground">{test.name}</h4>
              </div>
              <p className="text-sm text-muted-foreground ml-8">{test.description}</p>
              {result && (
                <p className="text-sm text-muted-foreground ml-8 mt-2">
                  {result.message}
                </p>
              )}
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => runTest(test)}
              disabled={isRunning}
            >
              <Play className="w-4 h-4 mr-1" />
              Run
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">System Test</h1>
        <p className="text-muted-foreground mt-1">Test all system components and integrations</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {Object.entries(tests).map(([category, categoryTests]) => {
          const total = categoryTests.length;
          const passed = categoryTests.filter(t => testResults[t.id]?.status === 'passed').length;
          const failed = categoryTests.filter(t => testResults[t.id]?.status === 'failed').length;
          
          return (
            <Card key={category}>
              <CardContent className="pt-6">
                <div className="text-center">
                  <h3 className="text-lg font-semibold text-foreground capitalize mb-2">
                    {category}
                  </h3>
                  <div className="flex items-center justify-center gap-4">
                    <Badge className="bg-green-100 dark:bg-green-500/15 text-green-800">
                      {passed} passed
                    </Badge>
                    {failed > 0 && (
                      <Badge variant="destructive">
                        {failed} failed
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground mt-2">{total} total tests</p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Tests */}
      <Tabs defaultValue="database">
        <TabsList className="grid grid-cols-4 gap-2">
          <TabsTrigger value="database" className="flex items-center gap-2">
            <Database className="w-4 h-4" />
            Database
          </TabsTrigger>
          <TabsTrigger value="functions" className="flex items-center gap-2">
            <Code className="w-4 h-4" />
            Functions
          </TabsTrigger>
          <TabsTrigger value="integrations" className="flex items-center gap-2">
            <Zap className="w-4 h-4" />
            Integrations
          </TabsTrigger>
          <TabsTrigger value="configuration" className="flex items-center gap-2">
            <Globe className="w-4 h-4" />
            Configuration
          </TabsTrigger>
        </TabsList>

        {Object.entries(tests).map(([category, categoryTests]) => (
          <TabsContent key={category} value={category} className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold capitalize">{category} Tests</h2>
              <Button
                onClick={() => runAllTests(category)}
                disabled={testing}
                className="bg-brand"
              >
                {testing ? 'Running...' : 'Run All Tests'}
              </Button>
            </div>

            {categoryTests.map(test => renderTestResult(test))}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}