import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  LogIn, LogOut, User, CheckCircle, XCircle,
  Play, Copy, AlertCircle, ExternalLink, Shield
} from "lucide-react";
import { motion } from "framer-motion";
import { createPageUrl } from "@/utils";

export default function TestAuth() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [testUsersCreated, setTestUsersCreated] = useState(false);
  const [copied, setCopied] = useState("");

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const isAuth = await base44.auth.isAuthenticated();
      if (isAuth) {
        const userData = await base44.auth.me();
        setUser(userData);
      }
    } catch (error) {
      console.error('Auth check error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await base44.auth.logout();
    window.location.reload();
  };

  const handleLogin = () => {
    base44.auth.redirectToLogin(window.location.pathname);
  };

  const copyToClipboard = (text, field) => {
    navigator.clipboard.writeText(text);
    setCopied(field);
    setTimeout(() => setCopied(""), 2000);
  };

  const createTestUsers = async () => {
    try {
      const response = await base44.functions.invoke('createTestUsers');
      if (response.data.success) {
        setTestUsersCreated(true);
        alert('✅ Test users created successfully!');
      }
    } catch (error) {
      alert('❌ Error creating test users. Check console for details.');
      console.error(error);
    }
  };

  const testCredentials = [
    {
      role: "Passenger",
      email: "passenger@test.joltcab.com",
      password: "TempPass123!",
      dashboard: "UserDashboard",
      color: "blue"
    },
    {
      role: "Driver",
      email: "driver@test.joltcab.com",
      password: "TempPass123!",
      dashboard: "DriverDashboard",
      color: "green"
    },
    {
      role: "Corporate",
      email: "corporate@test.joltcab.com",
      password: "TempPass123!",
      dashboard: "CorporateDashboard",
      color: "purple"
    },
    {
      role: "Hotel",
      email: "hotel@test.joltcab.com",
      password: "TempPass123!",
      dashboard: "HotelDashboard",
      color: "pink"
    },
    {
      role: "Dispatcher",
      email: "dispatcher@test.joltcab.com",
      password: "TempPass123!",
      dashboard: "DispatcherDashboard",
      color: "orange"
    },
    {
      role: "Admin",
      email: "admin@test.joltcab.com",
      password: "TempPass123!",
      dashboard: "AdminPanel",
      color: "red"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-[#15B46A] to-[#0F9456] rounded-3xl p-8 text-white"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Shield className="w-12 h-12" />
              <div>
                <h1 className="text-3xl font-bold">Authentication Testing</h1>
                <p className="text-white/90">Test login system and user roles</p>
              </div>
            </div>
            
            {user ? (
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-sm text-white/80">Logged in as</p>
                  <p className="font-bold">{user.full_name}</p>
                  <Badge variant="secondary" className="mt-1">
                    {user.role}
                  </Badge>
                </div>
                <Button
                  onClick={handleLogout}
                  variant="secondary"
                  className="bg-white text-[#15B46A]"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Logout
                </Button>
              </div>
            ) : (
              <Button
                onClick={handleLogin}
                variant="secondary"
                className="bg-white text-[#15B46A]"
              >
                <LogIn className="w-4 h-4 mr-2" />
                Login
              </Button>
            )}
          </div>
        </motion.div>

        {/* Current Status */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="w-5 h-5 text-[#15B46A]" />
              Current Authentication Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8">
                <div className="animate-spin w-8 h-8 border-4 border-[#15B46A] border-t-transparent rounded-full mx-auto"></div>
                <p className="text-gray-600 mt-4">Checking authentication...</p>
              </div>
            ) : user ? (
              <div className="space-y-4">
                <Alert className="border-green-200 bg-green-50">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <AlertDescription className="text-green-800">
                    ✅ You are logged in as <strong>{user.full_name}</strong>
                  </AlertDescription>
                </Alert>
                
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-600 mb-1">Email</p>
                    <p className="font-mono text-sm">{user.email}</p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-600 mb-1">Role</p>
                    <Badge>{user.role}</Badge>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-600 mb-1">User ID</p>
                    <p className="font-mono text-xs">{user.id}</p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-600 mb-1">Created</p>
                    <p className="text-sm">{new Date(user.created_date).toLocaleDateString()}</p>
                  </div>
                </div>

                <div className="pt-4">
                  <Button
                    onClick={() => {
                      const dashboards = {
                        user: "UserDashboard",
                        driver: "DriverDashboard",
                        corporate: "CorporateDashboard",
                        hotel: "HotelDashboard",
                        dispatcher: "DispatcherDashboard",
                        admin: "AdminPanel"
                      };
                      window.location.href = createPageUrl(dashboards[user.role] || "Home");
                    }}
                    className="bg-gradient-to-r from-[#15B46A] to-[#0F9456] text-white"
                  >
                    Go to My Dashboard
                    <ExternalLink className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </div>
            ) : (
              <Alert variant="destructive">
                <XCircle className="h-4 w-4" />
                <AlertDescription>
                  ❌ You are not logged in. Click "Login" button above or follow steps below.
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>

        {/* Step by Step Instructions */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Play className="w-5 h-5 text-[#15B46A]" />
              Step-by-Step: How to Test Login
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            
            {/* Step 1 */}
            <div className="border-l-4 border-[#15B46A] pl-6 py-4 bg-gradient-to-r from-green-50 to-white rounded-r-lg">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="text-xl font-bold mb-2 flex items-center gap-2">
                    <span className="bg-[#15B46A] text-white w-8 h-8 rounded-full flex items-center justify-center text-sm">1</span>
                    Create Test Users
                  </h3>
                  <p className="text-gray-700 mb-4">
                    First, you need to create test users in the database. Click the button below to create 6 test users (Passenger, Driver, Corporate, Hotel, Dispatcher, Admin).
                  </p>
                  <Button
                    onClick={createTestUsers}
                    className="bg-[#15B46A] text-white"
                    disabled={testUsersCreated}
                  >
                    <Play className="w-4 h-4 mr-2" />
                    {testUsersCreated ? "✅ Users Created" : "Create Test Users"}
                  </Button>
                  
                  {testUsersCreated && (
                    <Alert className="mt-4 border-green-200 bg-green-50">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      <AlertDescription className="text-green-800">
                        Test users created successfully! You can now proceed to step 2.
                      </AlertDescription>
                    </Alert>
                  )}
                </div>
              </div>
            </div>

            {/* Step 2 */}
            <div className="border-l-4 border-blue-500 pl-6 py-4 bg-gradient-to-r from-blue-50 to-white rounded-r-lg">
              <h3 className="text-xl font-bold mb-2 flex items-center gap-2">
                <span className="bg-blue-500 text-white w-8 h-8 rounded-full flex items-center justify-center text-sm">2</span>
                Choose a Test Account
              </h3>
              <p className="text-gray-700 mb-4">
                Below are the test credentials. Copy the email and password for the role you want to test.
              </p>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {testCredentials.map((cred) => (
                  <div
                    key={cred.role}
                    className={`bg-${cred.color}-50 border border-${cred.color}-200 rounded-lg p-4`}
                  >
                    <h4 className={`font-bold text-${cred.color}-900 mb-3 flex items-center gap-2`}>
                      <User className="w-4 h-4" />
                      {cred.role}
                    </h4>
                    
                    <div className="space-y-2">
                      <div>
                        <p className="text-xs text-gray-600 mb-1">Email:</p>
                        <div className="flex items-center gap-2">
                          <code className="text-xs bg-white px-2 py-1 rounded flex-1 overflow-hidden text-ellipsis">
                            {cred.email}
                          </code>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => copyToClipboard(cred.email, `${cred.role}-email`)}
                            className="h-8 w-8 p-0"
                          >
                            {copied === `${cred.role}-email` ? (
                              <CheckCircle className="w-4 h-4 text-green-600" />
                            ) : (
                              <Copy className="w-4 h-4" />
                            )}
                          </Button>
                        </div>
                      </div>

                      <div>
                        <p className="text-xs text-gray-600 mb-1">Password:</p>
                        <div className="flex items-center gap-2">
                          <code className="text-xs bg-white px-2 py-1 rounded flex-1">
                            {cred.password}
                          </code>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => copyToClipboard(cred.password, `${cred.role}-pass`)}
                            className="h-8 w-8 p-0"
                          >
                            {copied === `${cred.role}-pass` ? (
                              <CheckCircle className="w-4 h-4 text-green-600" />
                            ) : (
                              <Copy className="w-4 h-4" />
                            )}
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Step 3 */}
            <div className="border-l-4 border-purple-500 pl-6 py-4 bg-gradient-to-r from-purple-50 to-white rounded-r-lg">
              <h3 className="text-xl font-bold mb-2 flex items-center gap-2">
                <span className="bg-purple-500 text-white w-8 h-8 rounded-full flex items-center justify-center text-sm">3</span>
                Test Login Flow
              </h3>
              <p className="text-gray-700 mb-4">
                Choose one of these methods to test the login:
              </p>

              <div className="space-y-3">
                <div className="bg-white p-4 rounded-lg border">
                  <h4 className="font-bold mb-2">Method A: Click "Login" Button (Recommended)</h4>
                  <ol className="text-sm text-gray-700 space-y-1 list-decimal list-inside">
                    <li>Click the "Login" button at the top of this page</li>
                    <li>You'll be redirected to Base44's login page</li>
                    <li>Enter the test email and password</li>
                    <li>You'll be redirected back here (logged in)</li>
                  </ol>
                </div>

                <div className="bg-white p-4 rounded-lg border">
                  <h4 className="font-bold mb-2">Method B: Access Protected Page Directly</h4>
                  <ol className="text-sm text-gray-700 space-y-1 list-decimal list-inside">
                    <li>Click any dashboard link below (based on role)</li>
                    <li>Base44 will detect you're not logged in</li>
                    <li>You'll be auto-redirected to login page</li>
                    <li>After login, you'll return to the dashboard</li>
                  </ol>
                  
                  <div className="mt-4 flex flex-wrap gap-2">
                    {testCredentials.map((cred) => (
                      <Button
                        key={cred.dashboard}
                        variant="outline"
                        size="sm"
                        onClick={() => window.location.href = createPageUrl(cred.dashboard)}
                      >
                        {cred.role} Dashboard
                        <ExternalLink className="w-3 h-3 ml-1" />
                      </Button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Step 4 */}
            <div className="border-l-4 border-orange-500 pl-6 py-4 bg-gradient-to-r from-orange-50 to-white rounded-r-lg">
              <h3 className="text-xl font-bold mb-2 flex items-center gap-2">
                <span className="bg-orange-500 text-white w-8 h-8 rounded-full flex items-center justify-center text-sm">4</span>
                Verify & Test Features
              </h3>
              <p className="text-gray-700 mb-4">
                After logging in, test the features available for that role:
              </p>
              
              <div className="grid md:grid-cols-2 gap-3 text-sm">
                <div className="bg-white p-3 rounded border">
                  <h5 className="font-bold mb-1">👤 Passenger:</h5>
                  <ul className="text-gray-700 space-y-1">
                    <li>• Book a ride</li>
                    <li>• View ride history</li>
                    <li>• Manage wallet</li>
                  </ul>
                </div>
                <div className="bg-white p-3 rounded border">
                  <h5 className="font-bold mb-1">🚗 Driver:</h5>
                  <ul className="text-gray-700 space-y-1">
                    <li>• Accept rides</li>
                    <li>• Track earnings</li>
                    <li>• Manage vehicle</li>
                  </ul>
                </div>
                <div className="bg-white p-3 rounded border">
                  <h5 className="font-bold mb-1">🏢 Corporate:</h5>
                  <ul className="text-gray-700 space-y-1">
                    <li>• Manage employees</li>
                    <li>• View reports</li>
                    <li>• Control budget</li>
                  </ul>
                </div>
                <div className="bg-white p-3 rounded border">
                  <h5 className="font-bold mb-1">👑 Admin:</h5>
                  <ul className="text-gray-700 space-y-1">
                    <li>• Manage all users</li>
                    <li>• Configure system</li>
                    <li>• View analytics</li>
                  </ul>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Links */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Access Links</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-4">
              <Button
                variant="outline"
                className="justify-start"
                onClick={() => window.location.href = createPageUrl("Home")}
              >
                🏠 Home Page
              </Button>
              <Button
                variant="outline"
                className="justify-start"
                onClick={() => window.location.href = createPageUrl("Register")}
              >
                ✍️ Register New User
              </Button>
              <Button
                variant="outline"
                className="justify-start"
                onClick={() => window.open('/dashboard')}
              >
                ⚙️ Base44 Dashboard
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Troubleshooting */}
        <Card className="border-yellow-200 bg-yellow-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-yellow-900">
              <AlertCircle className="w-5 h-5" />
              Troubleshooting
            </CardTitle>
          </CardHeader>
          <CardContent className="text-yellow-900">
            <div className="space-y-3 text-sm">
              <div>
                <strong>❌ "createTestUsers function not found"</strong>
                <p className="text-yellow-800">
                  Go to Dashboard → Code → Functions and make sure the <code>createTestUsers</code> function exists.
                </p>
              </div>
              <div>
                <strong>❌ "Invalid credentials"</strong>
                <p className="text-yellow-800">
                  Make sure you ran Step 1 (Create Test Users) successfully. Check Dashboard → Data → User to verify users exist.
                </p>
              </div>
              <div>
                <strong>❌ "Redirect loop"</strong>
                <p className="text-yellow-800">
                  Clear browser cookies and cache, or try in incognito mode.
                </p>
              </div>
              <div>
                <strong>❌ "Page not found after login"</strong>
                <p className="text-yellow-800">
                  Make sure the dashboard page for that role exists (e.g., UserDashboard, DriverDashboard, etc.)
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

      </div>
    </div>
  );
}