import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Shield, Loader2, AlertCircle, Mail, Lock } from "lucide-react";
import { motion } from "framer-motion";

export default function AdminLogin() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    checkIfLoggedIn();
  }, []);

  const checkIfLoggedIn = async () => {
    try {
      const user = await base44.auth.me();
      if (user && user.role === 'admin') {
        window.location.href = createPageUrl("AdminPanel");
      }
    } catch (error) {
      // Not logged in, stay on login page
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const { data } = await base44.functions.invoke('adminLogin', {
        username,
        password
      });

      if (data.success) {
        // Login successful - redirect to admin panel
        window.location.href = createPageUrl("AdminPanel");
      } else {
        setError(data.error || "Login failed");
      }
    } catch (error) {
      setError(error.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = () => {
    window.location.href = createPageUrl("AdminForgotPassword");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand to-brand-dark flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <Card className="shadow-2xl border-0">
          <CardContent className="p-8">
            {/* Header */}
            <div className="text-center mb-8">
              <div className="w-20 h-20 bg-gradient-to-br from-brand to-brand-dark rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-xl">
                <Shield className="w-10 h-10 text-white" />
              </div>
              <h1 className="text-3xl font-bold text-foreground mb-2">
                SubeUp Admin
              </h1>
              <p className="text-muted-foreground">
                Enter your credentials to access the admin panel
              </p>
            </div>

            {/* Error Alert */}
            {error && (
              <Alert className="mb-6 border-red-200 bg-red-50">
                <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400" />
                <AlertDescription className="text-red-800">
                  {error}
                </AlertDescription>
              </Alert>
            )}

            {/* Login Form */}
            <form onSubmit={handleLogin} className="space-y-6">
              <div>
                <Label htmlFor="username" className="flex items-center gap-2 mb-2">
                  <Mail className="w-4 h-4" />
                  Username or Email
                </Label>
                <Input
                  id="username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="admin@joltcab.com"
                  className="h-12"
                  required
                  disabled={loading}
                />
              </div>

              <div>
                <Label htmlFor="password" className="flex items-center gap-2 mb-2">
                  <Lock className="w-4 h-4" />
                  Password
                </Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="h-12"
                  required
                  disabled={loading}
                />
              </div>

              <Button
                type="submit"
                className="w-full h-12 bg-gradient-to-r from-brand to-brand-dark hover:from-[#0F9456] hover:to-[#15B46A] text-white font-semibold text-lg"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Logging in...
                  </>
                ) : (
                  'Login to Admin Panel'
                )}
              </Button>
            </form>

            {/* Forgot Password */}
            <div className="mt-6 text-center">
              <button
                type="button"
                onClick={handleForgotPassword}
                className="text-brand hover:underline text-sm font-medium"
                disabled={loading}
              >
                Forgot your password?
              </button>
            </div>

            {/* Default Credentials Info */}
            <Alert className="mt-6 bg-blue-50 border-blue-200">
              <AlertCircle className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <AlertDescription className="text-sm text-blue-900">
                <strong>Default credentials:</strong><br />
                Username: <code className="bg-card px-2 py-1 rounded">eber</code><br />
                Password: <code className="bg-card px-2 py-1 rounded">developertest123abcxyz@</code>
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>

        {/* Back to Home */}
        <div className="text-center mt-6">
          <a
            href={createPageUrl("Home")}
            className="text-white hover:underline text-sm font-medium"
          >
            ← Back to Home
          </a>
        </div>
      </motion.div>
    </div>
  );
}