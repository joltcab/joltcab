import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  CheckCircle, XCircle, AlertCircle, Loader2, 
  Database, Map, CreditCard, Bell, MessageCircle,
  Users, Car, Settings, Globe
} from "lucide-react";
import { motion } from "framer-motion";

export default function SystemTest() {
  const [user, setUser] = useState(null);
  const [testResults, setTestResults] = useState({});
  const [testing, setTesting] = useState(false);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);
    } catch (error) {
      console.error("Error loading user");
    }
  };

  const tests = {
    database: [
      { 
        id: 'users', 
        name: 'User Entity', 
        test: async () => {
          const users = await base44.entities.User.filter({}, '-created_date', 5);
          return users.length > 0;
        }
      },
      { 
        id: 'rides', 
        name: 'Ride Entity', 
        test: async () => {
          const rides = await base44.entities.Ride.filter({}, '-created_date', 5);
          return true; // Even 0 rides is OK
        }
      },
      { 
        id: 'serviceTypes', 
        name: 'Service Types', 
        test: async () => {
          const types = await base44.entities.ServiceType.filter({});
          return types.length > 0;
        }
      },
      { 
        id: 'countries', 
        name: 'Countries', 
        test: async () => {
          const countries = await base44.entities.Country.filter({});
          return countries.length > 0;
        }
      },
      { 
        id: 'cities', 
        name: 'Cities', 
        test: async () => {
          const cities = await base44.entities.City.filter({});
          return cities.length > 0;
        }
      },
    ],
    maps: [
      { 
        id: 'googleMaps', 
        name: 'Google Maps API', 
        test: async () => {
          return typeof window.google !== 'undefined' && window.google.maps;
        }
      },
      { 
        id: 'geocoding', 
        name: 'Geocoding Service', 
        test: async () => {
          if (!window.google || !window.google.maps) return false;
          const geocoder = new window.google.maps.Geocoder();
          return !!geocoder;
        }
      },
    ],
    payments: [
      { 
        id: 'paymentMethods', 
        name: 'Payment Methods Entity', 
        test: async () => {
          const methods = await base44.entities.PaymentMethod.filter({});
          return true; // Even 0 is OK
        }
      },
      { 
        id: 'wallet', 
        name: 'Wallet Entity', 
        test: async () => {
          const wallets = await base44.entities.Wallet.filter({});
          return true;
        }
      },
      { 
        id: 'transactions', 
        name: 'Transaction Entity', 
        test: async () => {
          const transactions = await base44.entities.Transaction.filter({});
          return true;
        }
      },
    ],
    notifications: [
      { 
        id: 'notificationEntity', 
        name: 'Notification Entity', 
        test: async () => {
          const notifications = await base44.entities.Notification.filter({}, '-created_date', 5);
          return true;
        }
      },
      { 
        id: 'notificationSettings', 
        name: 'Notification Settings', 
        test: async () => {
          const settings = await base44.entities.NotificationSettings.filter({});
          return true;
        }
      },
    ],
    content: [
      { 
        id: 'blogPosts', 
        name: 'Blog Posts', 
        test: async () => {
          const posts = await base44.entities.BlogPost.filter({});
          return true;
        }
      },
      { 
        id: 'events', 
        name: 'Events', 
        test: async () => {
          const events = await base44.entities.Event.filter({});
          return true;
        }
      },
      { 
        id: 'categories', 
        name: 'Categories', 
        test: async () => {
          const categories = await base44.entities.Category.filter({});
          return true;
        }
      },
    ],
  };

  const runTests = async () => {
    setTesting(true);
    const results = {};

    for (const [category, categoryTests] of Object.entries(tests)) {
      results[category] = {};
      for (const test of categoryTests) {
        try {
          const result = await test.test();
          results[category][test.id] = { 
            success: result, 
            name: test.name 
          };
        } catch (error) {
          results[category][test.id] = { 
            success: false, 
            name: test.name,
            error: error.message 
          };
        }
        // Small delay to see progress
        await new Promise(resolve => setTimeout(resolve, 300));
        setTestResults({...results});
      }
    }

    setTesting(false);
  };

  const getTestIcon = (success) => {
    if (success === undefined) return <Loader2 className="w-5 h-5 animate-spin text-gray-400" />;
    if (success) return <CheckCircle className="w-5 h-5 text-green-600" />;
    return <XCircle className="w-5 h-5 text-red-600" />;
  };

  const getCategoryStats = (category) => {
    const categoryResults = testResults[category] || {};
    const tests = Object.values(categoryResults);
    const passed = tests.filter(t => t.success).length;
    const total = tests.length;
    return { passed, total };
  };

  const categoryIcons = {
    database: Database,
    maps: Map,
    payments: CreditCard,
    notifications: Bell,
    content: MessageCircle,
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-12 h-12 text-[#15B46A] animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-[#15B46A] to-[#0F9456] rounded-3xl p-8 text-white shadow-xl"
        >
          <h1 className="text-3xl font-bold mb-2">System Test Suite</h1>
          <p className="text-white/90">Test all system components and integrations</p>
        </motion.div>

        {/* Run Tests Button */}
        <Button
          onClick={runTests}
          disabled={testing}
          size="lg"
          className="w-full h-16 bg-gradient-to-r from-[#15B46A] to-[#0F9456] hover:from-[#0F9456] hover:to-[#15B46A] text-lg"
        >
          {testing ? (
            <>
              <Loader2 className="w-5 h-5 mr-2 animate-spin" />
              Running Tests...
            </>
          ) : (
            <>
              <Settings className="w-5 h-5 mr-2" />
              Run All Tests
            </>
          )}
        </Button>

        {/* Test Results */}
        <Tabs defaultValue="database" className="w-full">
          <TabsList className="grid w-full grid-cols-5">
            {Object.keys(tests).map(category => {
              const Icon = categoryIcons[category];
              const stats = getCategoryStats(category);
              return (
                <TabsTrigger key={category} value={category} className="flex items-center gap-2">
                  <Icon className="w-4 h-4" />
                  <span className="capitalize">{category}</span>
                  {stats.total > 0 && (
                    <Badge variant="outline" className="ml-2">
                      {stats.passed}/{stats.total}
                    </Badge>
                  )}
                </TabsTrigger>
              );
            })}
          </TabsList>

          {Object.entries(tests).map(([category, categoryTests]) => (
            <TabsContent key={category} value={category} className="space-y-4">
              {categoryTests.map(test => {
                const result = testResults[category]?.[test.id];
                return (
                  <motion.div
                    key={test.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                  >
                    <Card>
                      <CardContent className="p-6 flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          {getTestIcon(result?.success)}
                          <div>
                            <h3 className="font-semibold text-gray-900">{test.name}</h3>
                            {result?.error && (
                              <p className="text-sm text-red-600 mt-1">{result.error}</p>
                            )}
                          </div>
                        </div>
                        {result?.success !== undefined && (
                          <Badge className={result.success ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}>
                            {result.success ? "Passed" : "Failed"}
                          </Badge>
                        )}
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </TabsContent>
          ))}
        </Tabs>

        {/* Overall Summary */}
        {Object.keys(testResults).length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Overall Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {Object.entries(tests).map(([category]) => {
                  const stats = getCategoryStats(category);
                  const Icon = categoryIcons[category];
                  const percentage = stats.total > 0 ? Math.round((stats.passed / stats.total) * 100) : 0;
                  return (
                    <div key={category} className="text-center p-4 bg-gray-50 rounded-xl">
                      <Icon className="w-8 h-8 mx-auto mb-2 text-[#15B46A]" />
                      <p className="text-2xl font-bold text-gray-900">{percentage}%</p>
                      <p className="text-sm text-gray-600 capitalize">{category}</p>
                      <p className="text-xs text-gray-500 mt-1">{stats.passed}/{stats.total} passed</p>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}