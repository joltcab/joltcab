import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Terminal, User, Database, CheckCircle, XCircle, Loader2, AlertTriangle } from "lucide-react";

export default function TestAuth() {
  const [testEmail, setTestEmail] = useState("test@joltcab.com");
  const [testPassword, setTestPassword] = useState("test123456");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);

  const addResult = (test, status, message, details = null) => {
    setResults(prev => [...prev, { 
      test, 
      status, 
      message, 
      details,
      timestamp: new Date().toISOString() 
    }]);
  };

  const testBasicConnection = async () => {
    setLoading(true);
    setResults([]);

    try {
      addResult("🔌 Connection Test", "running", "Testing base44 SDK...");
      
      // Test 1: Check if SDK is loaded
      if (typeof base44 === 'undefined') {
        addResult("🔌 Connection Test", "error", "base44 SDK not loaded!");
        setLoading(false);
        return;
      }
      
      addResult("🔌 Connection Test", "success", "SDK loaded successfully");

      // Test 2: Check auth methods
      addResult("🔑 Auth Methods", "running", "Checking available methods...");
      const authMethods = Object.keys(base44.auth);
      addResult("🔑 Auth Methods", "success", "Available: " + authMethods.join(", "), authMethods);

      // Test 3: Check current auth status
      addResult("👤 Auth Status", "running", "Checking if logged in...");
      try {
        const user = await base44.auth.me();
        addResult("👤 Auth Status", "success", "Logged in as: " + user.email, user);
        setCurrentUser(user);
      } catch (error) {
        addResult("👤 Auth Status", "info", "Not logged in (this is OK)", error.message);
        setCurrentUser(null);
      }

      // Test 4: Check if user entity is accessible
      addResult("📦 Entity Access", "running", "Testing User entity access...");
      try {
        const users = await base44.entities.User.list();
        addResult("📦 Entity Access", "success", "Found " + users.length + " users", users.slice(0, 3));
      } catch (error) {
        addResult("📦 Entity Access", "warning", "Cannot list users: " + error.message, error);
      }

    } catch (error) {
      addResult("❌ Test Failed", "error", error.message, error);
    }

    setLoading(false);
  };

  const testRegistration = async () => {
    setLoading(true);
    setResults([]);

    try {
      const email = testEmail;
      const password = testPassword;

      addResult("📝 Starting Registration", "running", "Email: " + email);

      // Step 1: Check if user exists
      addResult("1️⃣ Check Existing User", "running", "Checking if email is already registered...");
      try {
        const existingUsers = await base44.entities.User.filter({ email });
        if (existingUsers && existingUsers.length > 0) {
          addResult("1️⃣ Check Existing User", "warning", "User already exists! Trying to login instead...", existingUsers[0]);
          
          // Try to login
          try {
            await base44.auth.login(email, password);
            const user = await base44.auth.me();
            addResult("✅ Login Successful", "success", "Logged in as existing user", user);
            setCurrentUser(user);
            setLoading(false);
            return;
          } catch (loginError) {
            addResult("❌ Login Failed", "error", "User exists but login failed: " + loginError.message, loginError);
          }
        } else {
          addResult("1️⃣ Check Existing User", "success", "Email is available");
        }
      } catch (error) {
        addResult("1️⃣ Check Existing User", "warning", "Cannot check (will try to register anyway)", error.message);
      }

      // Step 2: Try to register
      addResult("2️⃣ Register", "running", "Calling base44.auth.register()...");
      try {
        const registerResult = await base44.auth.register(email, password);
        addResult("2️⃣ Register", "success", "Registration call successful", registerResult);
      } catch (registerError) {
        addResult("2️⃣ Register", "error", "Registration failed: " + registerError.message, {
          error: registerError.message,
          stack: registerError.stack,
          response: registerError.response?.data
        });
        setLoading(false);
        return;
      }

      // Step 3: Try to login
      addResult("3️⃣ Login", "running", "Attempting to login...");
      try {
        await base44.auth.login(email, password);
        addResult("3️⃣ Login", "success", "Login successful");
      } catch (loginError) {
        addResult("3️⃣ Login", "error", "Login failed: " + loginError.message, loginError);
        setLoading(false);
        return;
      }

      // Step 4: Get user info
      addResult("4️⃣ Get User Info", "running", "Fetching user data...");
      try {
        const user = await base44.auth.me();
        addResult("4️⃣ Get User Info", "success", "User data retrieved", user);
        setCurrentUser(user);
      } catch (error) {
        addResult("4️⃣ Get User Info", "error", "Cannot get user: " + error.message, error);
        setLoading(false);
        return;
      }

      // Step 5: Update profile
      addResult("5️⃣ Update Profile", "running", "Setting additional user data...");
      try {
        await base44.auth.updateMe({
          full_name: "Test User",
          phone: "+1234567890",
          role: "user",
          status: "active"
        });
        addResult("5️⃣ Update Profile", "success", "Profile updated");
      } catch (error) {
        addResult("5️⃣ Update Profile", "warning", "Profile update failed (non-critical): " + error.message, error);
      }

      // Final check
      const finalUser = await base44.auth.me();
      addResult("✅ Complete", "success", "Registration and setup complete!", finalUser);

    } catch (error) {
      addResult("❌ Unexpected Error", "error", error.message, {
        error: error.message,
        stack: error.stack,
        response: error.response?.data
      });
    }

    setLoading(false);
  };

  const quickLogin = async () => {
    setLoading(true);
    setResults([]);
    try {
      addResult("Login", "running", "Logging in...");
      await base44.auth.login(testEmail, testPassword);
      const user = await base44.auth.me();
      setCurrentUser(user);
      addResult("Login", "success", "Logged in as: " + user.email, user);
    } catch (error) {
      addResult("Login", "error", error.message, {
        error: error.message,
        response: error.response?.data
      });
    }
    setLoading(false);
  };

  const quickLogout = async () => {
    setLoading(true);
    try {
      await base44.auth.logout();
      setCurrentUser(null);
      addResult("Logout", "success", "Logged out successfully");
    } catch (error) {
      addResult("Logout", "error", error.message);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-6xl mx-auto">
        <Card className="mb-6 border-2 border-indigo-200">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Terminal className="w-8 h-8 text-indigo-600" />
                <div>
                  <CardTitle className="text-2xl">🔬 Authentication Diagnostic Tool</CardTitle>
                  <p className="text-sm text-gray-600 mt-1">Deep debugging for registration issues</p>
                </div>
              </div>
              {currentUser && (
                <Badge className="bg-green-100 text-green-800 px-4 py-2">
                  <User className="w-4 h-4 mr-2" />
                  {currentUser.email}
                </Badge>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Test Email</Label>
                  <Input 
                    value={testEmail} 
                    onChange={(e) => setTestEmail(e.target.value)}
                    disabled={loading}
                  />
                </div>
                <div>
                  <Label>Test Password</Label>
                  <Input 
                    type="password"
                    value={testPassword} 
                    onChange={(e) => setTestPassword(e.target.value)}
                    disabled={loading}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <Button 
                  onClick={testBasicConnection} 
                  disabled={loading}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Database className="w-4 h-4 mr-2" />}
                  Test Connection
                </Button>
                
                <Button 
                  onClick={testRegistration} 
                  disabled={loading}
                  className="bg-indigo-600 hover:bg-indigo-700"
                >
                  {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Terminal className="w-4 h-4 mr-2" />}
                  Test Registration
                </Button>
                
                <Button 
                  onClick={quickLogin} 
                  disabled={loading}
                  variant="outline"
                >
                  Quick Login
                </Button>
                
                <Button 
                  onClick={quickLogout} 
                  disabled={loading}
                  variant="outline"
                >
                  Logout
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5" />
              Diagnostic Results
            </CardTitle>
          </CardHeader>
          <CardContent>
            {results.length === 0 ? (
              <Alert className="bg-blue-50 border-blue-200">
                <AlertDescription>
                  <p className="font-semibold mb-2">👆 Click "Test Registration" to see detailed debugging info</p>
                  <p className="text-sm">This will show you EXACTLY what's failing and why.</p>
                </AlertDescription>
              </Alert>
            ) : (
              <div className="space-y-3">
                {results.map((result, index) => (
                  <Alert 
                    key={index}
                    className={
                      result.status === 'success' ? 'bg-green-50 border-green-200' :
                      result.status === 'error' ? 'bg-red-50 border-red-200' :
                      result.status === 'warning' ? 'bg-yellow-50 border-yellow-200' :
                      result.status === 'running' ? 'bg-blue-50 border-blue-200' :
                      'bg-gray-50 border-gray-200'
                    }
                  >
                    <div className="flex items-start gap-3">
                      {result.status === 'success' && <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />}
                      {result.status === 'error' && <XCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />}
                      {result.status === 'running' && <Loader2 className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5 animate-spin" />}
                      {result.status === 'warning' && <AlertTriangle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />}
                      
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-gray-900">{result.test}</p>
                        <p className="text-sm text-gray-600">{result.message}</p>
                        
                        {result.details && (
                          <details className="mt-2">
                            <summary className="text-xs text-gray-500 cursor-pointer hover:text-gray-700">
                              🔍 Show technical details
                            </summary>
                            <pre className="mt-2 p-3 bg-gray-900 text-green-400 text-xs rounded overflow-x-auto">
                              {JSON.stringify(result.details, null, 2)}
                            </pre>
                          </details>
                        )}
                        
                        <p className="text-xs text-gray-400 mt-1">
                          {new Date(result.timestamp).toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                  </Alert>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Alert className="mt-6 bg-amber-50 border-amber-200">
          <AlertTriangle className="w-5 h-5 text-amber-600" />
          <AlertDescription>
            <p className="font-semibold text-amber-900 mb-2">📋 Instructions:</p>
            <ol className="text-sm text-amber-800 space-y-1 list-decimal list-inside">
              <li>Click "Test Connection" first to verify base44 SDK is working</li>
              <li>Then click "Test Registration" to see step-by-step what happens</li>
              <li>Look for any ❌ red errors - those show the exact problem</li>
              <li>Click "Show technical details" to see the full error</li>
              <li>Share the error details with me to fix it!</li>
            </ol>
          </AlertDescription>
        </Alert>
      </div>
    </div>
  );
}