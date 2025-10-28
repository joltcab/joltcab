import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Terminal, User, Database, CheckCircle, XCircle, Loader2 } from "lucide-react";

export default function TestAuth() {
  const [testEmail] = useState("test@joltcab.com");
  const [testPassword] = useState("test123456");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);

  const addResult = (test, status, message) => {
    setResults(prev => [...prev, { test, status, message, timestamp: new Date().toISOString() }]);
  };

  const runFullTest = async () => {
    setLoading(true);
    setResults([]);

    try {
      // Test 1: Check if logged in
      addResult("Check Authentication", "running", "Checking current auth status...");
      try {
        const user = await base44.auth.me();
        addResult("Check Authentication", "success", "User is logged in: " + user.email);
        setCurrentUser(user);
      } catch (error) {
        addResult("Check Authentication", "info", "No user logged in");
        setCurrentUser(null);
      }

      // Test 2: Check if test user exists
      addResult("Check Test User", "running", "Looking for test user...");
      try {
        const users = await base44.entities.User.filter({ email: testEmail });
        if (users && users.length > 0) {
          addResult("Check Test User", "success", "Test user exists");
        } else {
          addResult("Check Test User", "warning", "Test user does not exist, will create...");
          
          // Test 3: Create test user
          addResult("Create Test User", "running", "Creating test user...");
          try {
            await base44.auth.register(testEmail, testPassword);
            addResult("Create Test User", "success", "Test user created successfully");
            
            // Login with new user
            await base44.auth.login(testEmail, testPassword);
            
            // Update profile
            await base44.auth.updateMe({
              full_name: "Test User",
              phone: "+1234567890",
              role: "user",
              status: "active"
            });
            
            addResult("Update Test User", "success", "Test user profile updated");
          } catch (createError) {
            addResult("Create Test User", "error", "Failed: " + createError.message);
          }
        }
      } catch (error) {
        addResult("Check Test User", "error", "Error: " + error.message);
      }

      // Test 4: Try to login
      addResult("Test Login", "running", "Attempting login...");
      try {
        // Logout first if logged in
        try {
          await base44.auth.logout();
        } catch (e) {
          // Ignore logout errors
        }

        await base44.auth.login(testEmail, testPassword);
        addResult("Test Login", "success", "Login successful!");

        // Get user info
        const loggedUser = await base44.auth.me();
        addResult("Get User Info", "success", "User: " + loggedUser.email + " (Role: " + loggedUser.role + ")");
        setCurrentUser(loggedUser);

      } catch (loginError) {
        addResult("Test Login", "error", "Login failed: " + loginError.message);
      }

      // Test 5: List all users (admin only)
      addResult("List Users", "running", "Fetching all users...");
      try {
        const allUsers = await base44.entities.User.list();
        addResult("List Users", "success", "Found " + allUsers.length + " users in database");
      } catch (error) {
        addResult("List Users", "warning", "Cannot list users (permission issue or no users)");
      }

    } catch (error) {
      addResult("Test Suite", "error", "Unexpected error: " + error.message);
    }

    setLoading(false);
  };

  const createTestUser = async () => {
    setLoading(true);
    try {
      await base44.auth.register(testEmail, testPassword);
      await base44.auth.login(testEmail, testPassword);
      await base44.auth.updateMe({
        full_name: "Test User",
        phone: "+1234567890",
        role: "user",
        status: "active"
      });
      addResult("Quick Create", "success", "Test user created and logged in!");
      const user = await base44.auth.me();
      setCurrentUser(user);
    } catch (error) {
      addResult("Quick Create", "error", error.message);
    }
    setLoading(false);
  };

  const quickLogin = async () => {
    setLoading(true);
    try {
      await base44.auth.login(testEmail, testPassword);
      const user = await base44.auth.me();
      setCurrentUser(user);
      addResult("Quick Login", "success", "Logged in as: " + user.email);
    } catch (error) {
      addResult("Quick Login", "error", error.message);
    }
    setLoading(false);
  };

  const quickLogout = async () => {
    setLoading(true);
    try {
      await base44.auth.logout();
      setCurrentUser(null);
      addResult("Quick Logout", "success", "Logged out successfully");
    } catch (error) {
      addResult("Quick Logout", "error", error.message);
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
                  <CardTitle className="text-2xl">Authentication Test Suite</CardTitle>
                  <p className="text-sm text-gray-600 mt-1">Debug and test authentication system</p>
                </div>
              </div>
              {currentUser && (
                <Badge className="bg-green-100 text-green-800 px-4 py-2">
                  <User className="w-4 h-4 mr-2" />
                  Logged in: {currentUser.email}
                </Badge>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <Button 
                onClick={runFullTest} 
                disabled={loading}
                className="bg-indigo-600 hover:bg-indigo-700"
              >
                {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Terminal className="w-4 h-4 mr-2" />}
                Run Full Test
              </Button>
              
              <Button 
                onClick={createTestUser} 
                disabled={loading}
                variant="outline"
              >
                Create Test User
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

            <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
              <p className="text-sm font-mono">
                <strong>Test Credentials:</strong><br />
                Email: {testEmail}<br />
                Password: {testPassword}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="w-5 h-5" />
              Test Results
            </CardTitle>
          </CardHeader>
          <CardContent>
            {results.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No tests run yet. Click "Run Full Test" to start.</p>
            ) : (
              <div className="space-y-2">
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
                      {result.status === 'warning' && <AlertDescription className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />}
                      
                      <div className="flex-1">
                        <p className="font-semibold text-gray-900">{result.test}</p>
                        <p className="text-sm text-gray-600">{result.message}</p>
                        <p className="text-xs text-gray-400 mt-1">{new Date(result.timestamp).toLocaleTimeString()}</p>
                      </div>
                    </div>
                  </Alert>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}