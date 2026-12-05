import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Users, Car, Mail, MessageSquare, Database, Play, CheckCircle2,
  XCircle, Loader2, Terminal, Copy, AlertTriangle, Info, Zap
} from "lucide-react";
import { motion } from "framer-motion";

export default function TestingSuite() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [testResults, setTestResults] = useState({});
  const [runningTest, setRunningTest] = useState(null);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const userData = await base44.auth.me();
      if (userData.role !== 'admin') {
        window.location.href = '/';
        return;
      }
      setUser(userData);
    } catch (error) {
      window.location.href = '/';
    } finally {
      setLoading(false);
    }
  };

  const runTest = async (testName, testFn) => {
    setRunningTest(testName);
    const startTime = Date.now();
    
    try {
      const result = await testFn();
      const duration = Date.now() - startTime;
      
      setTestResults(prev => ({
        ...prev,
        [testName]: {
          status: 'success',
          message: result.message || 'Test passed',
          data: result.data,
          duration: `${duration}ms`,
          timestamp: new Date().toISOString()
        }
      }));
    } catch (error) {
      const duration = Date.now() - startTime;
      setTestResults(prev => ({
        ...prev,
        [testName]: {
          status: 'error',
          message: error.message || 'Test failed',
          error: error,
          duration: `${duration}ms`,
          timestamp: new Date().toISOString()
        }
      }));
    } finally {
      setRunningTest(null);
    }
  };

  // ============================================
  // TEST FUNCTIONS
  // ============================================

  const testCreateUsers = async () => {
    const { data } = await base44.functions.invoke('createTestUsers');
    return {
      message: 'Test users created successfully',
      data: data
    };
  };

  const testEmailSystem = async () => {
    const { data } = await base44.functions.invoke('sendTestEmail', {
      to: user.email,
      smtp_config: {} // Will use default config
    });
    
    if (!data.success) {
      throw new Error(data.error || 'Email test failed');
    }
    
    return {
      message: `Test email sent to ${user.email}`,
      data: data
    };
  };

  const testDatabaseConnection = async () => {
    const users = await base44.entities.User.list(undefined, 1);
    const drivers = await base44.entities.DriverProfile.list(undefined, 1);
    const rides = await base44.entities.Ride.list(undefined, 1);
    
    return {
      message: 'Database connection successful',
      data: {
        users_count: users.length,
        drivers_count: drivers.length,
        rides_count: rides.length
      }
    };
  };

  const testSeedData = async () => {
    const { data } = await base44.functions.invoke('seedCompleteTestData', {
      environment: 'development'
    });
    
    return {
      message: 'Test data seeded successfully',
      data: data.summary
    };
  };

  const testSystemConfig = async () => {
    const { data } = await base44.functions.invoke('seedSystemConfig');
    
    return {
      message: 'System configuration seeded',
      data: data.stats
    };
  };

  const testEmailTemplates = async () => {
    const { data } = await base44.functions.invoke('seedEmailTemplates');
    
    return {
      message: 'Email templates seeded',
      data: data.stats
    };
  };

  const testSMSTemplates = async () => {
    const { data } = await base44.functions.invoke('seedSMSTemplates');
    
    return {
      message: 'SMS templates seeded',
      data: data.stats
    };
  };

  const testNotificationSystem = async () => {
    const { data } = await base44.functions.invoke('sendNotification', {
      user_email: user.email,
      type: 'info',
      title: 'Test Notification',
      message: 'This is a test notification from Testing Suite',
      channels: ['push']
    });
    
    return {
      message: 'Notification sent successfully',
      data: data
    };
  };

  const testFareCalculation = async () => {
    const { data } = await base44.functions.invoke('calculateAdvancedFare', {
      distance_km: 10,
      duration_minutes: 20,
      service_type_id: 'test',
      pickup_lat: 33.7490,
      pickup_lng: -84.3880,
      dropoff_lat: 33.7926,
      dropoff_lng: -84.3257
    });
    
    return {
      message: 'Fare calculation successful',
      data: data
    };
  };

  const testDriverMatching = async () => {
    const { data } = await base44.functions.invoke('findNearbyDrivers', {
      latitude: 33.7490,
      longitude: -84.3880,
      radius_km: 10,
      service_type_id: 'test'
    });
    
    return {
      message: 'Driver matching successful',
      data: {
        drivers_found: data.drivers?.length || 0
      }
    };
  };

  // ============================================
  // TEST CATEGORIES
  // ============================================

  const testCategories = [
    {
      title: "User Management",
      icon: Users,
      color: "from-blue-500 to-blue-600",
      tests: [
        {
          id: 'create_users',
          name: 'Create Test Users',
          description: 'Create test users for all roles (Passenger, Driver, Corporate, Hotel, Dispatcher, Admin)',
          action: () => runTest('create_users', testCreateUsers),
          critical: true
        },
        {
          id: 'db_connection',
          name: 'Database Connection',
          description: 'Test database connectivity and entity queries',
          action: () => runTest('db_connection', testDatabaseConnection),
          critical: true
        }
      ]
    },
    {
      title: "Data Seeding",
      icon: Database,
      color: "from-purple-500 to-purple-600",
      tests: [
        {
          id: 'seed_data',
          name: 'Seed Complete Test Data',
          description: 'Populate database with realistic test data (users, rides, transactions)',
          action: () => runTest('seed_data', testSeedData),
          critical: false
        },
        {
          id: 'system_config',
          name: 'Seed System Configuration',
          description: 'Populate system configuration settings',
          action: () => runTest('system_config', testSystemConfig),
          critical: false
        }
      ]
    },
    {
      title: "Communication",
      icon: Mail,
      color: "from-green-500 to-green-600",
      tests: [
        {
          id: 'email_system',
          name: 'Email System',
          description: 'Test SMTP configuration and send test email',
          action: () => runTest('email_system', testEmailSystem),
          critical: true
        },
        {
          id: 'email_templates',
          name: 'Seed Email Templates',
          description: 'Create default email templates',
          action: () => runTest('email_templates', testEmailTemplates),
          critical: false
        },
        {
          id: 'sms_templates',
          name: 'Seed SMS Templates',
          description: 'Create default SMS templates',
          action: () => runTest('sms_templates', testSMSTemplates),
          critical: false
        },
        {
          id: 'notifications',
          name: 'Notification System',
          description: 'Test push notification delivery',
          action: () => runTest('notifications', testNotificationSystem),
          critical: true
        }
      ]
    },
    {
      title: "Core Features",
      icon: Car,
      color: "from-orange-500 to-orange-600",
      tests: [
        {
          id: 'fare_calc',
          name: 'Fare Calculation',
          description: 'Test advanced fare calculation with surge, zones, etc.',
          action: () => runTest('fare_calc', testFareCalculation),
          critical: true
        },
        {
          id: 'driver_matching',
          name: 'Driver Matching',
          description: 'Test nearby driver search algorithm',
          action: () => runTest('driver_matching', testDriverMatching),
          critical: true
        }
      ]
    }
  ];

  const getTestStatus = (testId) => {
    return testResults[testId];
  };

  const copyTestCredentials = () => {
    const credentials = `
JoltCab Test Credentials
========================

Passenger:
Email: passenger@test.joltcab.net
Password: Test123!

Driver:
Email: driver@test.joltcab.net
Password: Test123!

Corporate:
Email: corporate@test.joltcab.net
Password: Test123!

Hotel:
Email: hotel@test.joltcab.net
Password: Test123!

Dispatcher:
Email: dispatcher@test.joltcab.net
Password: Test123!

Admin:
Email: admin@test.joltcab.net
Password: Test123!
    `.trim();

    navigator.clipboard.writeText(credentials);
    alert('Test credentials copied to clipboard!');
  };

  const runAllCriticalTests = async () => {
    const criticalTests = testCategories.flatMap(cat => 
      cat.tests.filter(t => t.critical)
    );

    for (const test of criticalTests) {
      await test.action();
      // Wait 500ms between tests
      await new Promise(resolve => setTimeout(resolve, 500));
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-12 h-12 text-brand animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">🧪 Testing Suite</h1>
          <p className="text-muted-foreground">
            Comprehensive testing tools for JoltCab application
          </p>
        </div>
        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={copyTestCredentials}
            className="gap-2"
          >
            <Copy className="w-4 h-4" />
            Copy Test Credentials
          </Button>
          <Button
            onClick={runAllCriticalTests}
            disabled={runningTest}
            className="bg-brand hover:bg-brand-dark gap-2"
          >
            <Zap className="w-4 h-4" />
            Run All Critical Tests
          </Button>
        </div>
      </div>

      {/* Test Categories */}
      <div className="space-y-6">
        {testCategories.map((category, catIndex) => {
          const Icon = category.icon;
          return (
            <motion.div
              key={category.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: catIndex * 0.1 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${category.color} flex items-center justify-center`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <span>{category.title}</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {category.tests.map((test) => {
                    const status = getTestStatus(test.id);
                    const isRunning = runningTest === test.id;

                    return (
                      <div
                        key={test.id}
                        className="flex items-center justify-between p-4 bg-muted/50 rounded-lg hover:bg-muted transition-colors"
                      >
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-semibold text-foreground">
                              {test.name}
                            </h4>
                            {test.critical && (
                              <Badge className="bg-red-100 dark:bg-red-500/15 text-red-800 text-xs">
                                Critical
                              </Badge>
                            )}
                            {status && (
                              <Badge className={
                                status.status === 'success' 
                                  ? 'bg-green-100 dark:bg-green-500/15 text-green-800'
                                  : 'bg-red-100 dark:bg-red-500/15 text-red-800'
                              }>
                                {status.status === 'success' ? 'Passed' : 'Failed'}
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {test.description}
                          </p>
                          
                          {/* Test Result */}
                          {status && (
                            <div className="mt-2 p-3 bg-card rounded border">
                              <div className="flex items-start gap-2 mb-2">
                                {status.status === 'success' ? (
                                  <CheckCircle2 className="w-4 h-4 text-green-600 dark:text-green-400 mt-0.5" />
                                ) : (
                                  <XCircle className="w-4 h-4 text-red-600 dark:text-red-400 mt-0.5" />
                                )}
                                <div className="flex-1">
                                  <p className="text-sm font-medium text-foreground">
                                    {status.message}
                                  </p>
                                  <p className="text-xs text-muted-foreground mt-1">
                                    Duration: {status.duration} • {new Date(status.timestamp).toLocaleString()}
                                  </p>
                                </div>
                              </div>
                              
                              {status.data && (
                                <details className="mt-2">
                                  <summary className="text-xs text-muted-foreground cursor-pointer hover:text-foreground">
                                    View Details
                                  </summary>
                                  <pre className="mt-2 p-2 bg-muted/50 rounded text-xs overflow-auto max-h-40">
                                    {JSON.stringify(status.data, null, 2)}
                                  </pre>
                                </details>
                              )}
                              
                              {status.error && (
                                <div className="mt-2 p-2 bg-red-50 rounded">
                                  <p className="text-xs text-red-800">
                                    {status.error.message || 'Unknown error'}
                                  </p>
                                </div>
                              )}
                            </div>
                          )}
                        </div>

                        <Button
                          onClick={test.action}
                          disabled={isRunning || runningTest !== null}
                          className="ml-4"
                        >
                          {isRunning ? (
                            <>
                              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                              Running...
                            </>
                          ) : (
                            <>
                              <Play className="w-4 h-4 mr-2" />
                              Run Test
                            </>
                          )}
                        </Button>
                      </div>
                    );
                  })}
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Test Credentials Card */}
      <Card className="bg-gradient-to-br from-gray-800 to-gray-900 text-white">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Terminal className="w-5 h-5" />
            Test Credentials
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-4 font-mono text-sm">
            <div>
              <p className="text-muted-foreground mb-1">Passenger</p>
              <p>passenger@test.joltcab.net</p>
            </div>
            <div>
              <p className="text-muted-foreground mb-1">Driver</p>
              <p>driver@test.joltcab.net</p>
            </div>
            <div>
              <p className="text-muted-foreground mb-1">Corporate</p>
              <p>corporate@test.joltcab.net</p>
            </div>
            <div>
              <p className="text-muted-foreground mb-1">Hotel</p>
              <p>hotel@test.joltcab.net</p>
            </div>
            <div>
              <p className="text-muted-foreground mb-1">Dispatcher</p>
              <p>dispatcher@test.joltcab.net</p>
            </div>
            <div>
              <p className="text-muted-foreground mb-1">Admin</p>
              <p>admin@test.joltcab.net</p>
            </div>
          </div>
          <p className="text-muted-foreground mt-4 text-sm">
            Password for all accounts: <span className="text-white font-semibold">Test123!</span>
          </p>
        </CardContent>
      </Card>

      {/* Info */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="p-4 flex gap-3">
          <Info className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-blue-900">
            <p className="font-semibold mb-1">Testing Best Practices</p>
            <ul className="list-disc list-inside space-y-1 text-blue-800">
              <li>Run "Create Test Users" first before other tests</li>
              <li>Seed data tests will populate the database with realistic test data</li>
              <li>Email tests require SMTP configuration in Admin → Email Settings</li>
              <li>All test credentials use password: Test123!</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}