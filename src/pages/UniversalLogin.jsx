import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { createPageUrl } from "@/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Eye, EyeOff, Loader2, LogIn, Mail, Phone, Lock, ArrowLeft } from "lucide-react";

export default function UniversalLogin() {
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [loginData, setLoginData] = useState({
    identifier: "",
    password: ""
  });

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const user = await base44.auth.me();
      if (user) {
        redirectToDashboard(user.role);
      }
    } catch (error) {
      // Not logged in
    }
  };

  const redirectToDashboard = (role) => {
    const dashboards = {
      user: "UserDashboard",
      driver: "DriverDashboard",
      corporate: "CorporateDashboard",
      hotel: "HotelDashboard",
      dispatcher: "DispatcherDashboard",
      partner: "PartnerDashboard",
      admin: "AdminPanel"
    };
    window.location.href = createPageUrl(dashboards[role] || "UserDashboard");
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    
    if (!loginData.identifier || !loginData.password) {
      setMessage({ type: 'error', text: 'Please fill in all fields' });
      return;
    }

    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      console.log('🔐 Attempting login for:', loginData.identifier);

      // Intentar login directo con base44
      await base44.auth.login(loginData.identifier, loginData.password);
      
      // Obtener usuario
      const user = await base44.auth.me();
      
      if (!user) {
        throw new Error('Could not get user info');
      }

      console.log('✅ Login successful. User role:', user.role);

      // Verificar estado de la cuenta
      if (user.status === 'suspended') {
        setMessage({ 
          type: 'error', 
          text: '❌ Your account has been suspended. Contact support for assistance.' 
        });
        await base44.auth.logout();
        setLoading(false);
        return;
      }

      if (user.status === 'pending' && user.role === 'driver') {
        setMessage({ 
          type: 'warning', 
          text: '⏳ Your driver account is pending verification. Redirecting...' 
        });
        setTimeout(() => {
          window.location.href = createPageUrl("CompleteVerification");
        }, 2000);
        return;
      }

      setMessage({ 
        type: 'success', 
        text: '✅ Login successful! Redirecting to your dashboard...' 
      });

      setTimeout(() => {
        redirectToDashboard(user.role);
      }, 1000);

    } catch (error) {
      console.error('❌ Login error:', error);
      
      let errorMsg = 'Invalid email or password';
      
      if (error.message.includes('Invalid login credentials')) {
        errorMsg = '❌ Invalid email or password. Please try again.';
      } else if (error.message.includes('Email not confirmed')) {
        errorMsg = '❌ Please verify your email before logging in.';
      }
      
      setMessage({ 
        type: 'error', 
        text: errorMsg
      });
      setLoading(false);
    }
  };

  const getIdentifierIcon = () => {
    if (loginData.identifier.includes('@')) return Mail;
    if (/^\+?[\d\s\-\(\)]+$/.test(loginData.identifier)) return Phone;
    return Mail;
  };

  const IdentifierIcon = getIdentifierIcon();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Button
          variant="ghost"
          className="mb-4"
          onClick={() => window.location.href = createPageUrl("Home")}
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Home
        </Button>

        <Card className="shadow-2xl">
          <CardHeader className="text-center pb-6">
            <div className="mx-auto w-16 h-16 bg-gradient-to-br from-[#15B46A] to-[#0F9456] rounded-full flex items-center justify-center mb-4">
              <LogIn className="w-8 h-8 text-white" />
            </div>
            <CardTitle className="text-3xl font-bold text-gray-900">
              Welcome Back
            </CardTitle>
            <p className="text-gray-600 mt-2">Sign in to your JoltCab account</p>
          </CardHeader>

          <CardContent>
            {message.text && (
              <Alert className={`mb-6 ${
                message.type === 'success' 
                  ? 'bg-green-50 border-green-200 text-green-800' 
                  : message.type === 'warning'
                    ? 'bg-yellow-50 border-yellow-200 text-yellow-800'
                    : 'bg-red-50 border-red-200 text-red-800'
              }`}>
                <AlertDescription>{message.text}</AlertDescription>
              </Alert>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="identifier">Email or Phone Number</Label>
                <div className="relative">
                  <IdentifierIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <Input
                    id="identifier"
                    type="text"
                    value={loginData.identifier}
                    onChange={(e) => setLoginData({...loginData, identifier: e.target.value})}
                    placeholder="your@email.com or +1234567890"
                    required
                    disabled={loading}
                    className="text-lg py-6 pl-11"
                    autoComplete="username"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={loginData.password}
                    onChange={(e) => setLoginData({...loginData, password: e.target.value})}
                    placeholder="Enter your password"
                    required
                    disabled={loading}
                    className="text-lg py-6 pl-11 pr-11"
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <a 
                  href={createPageUrl("ForgotPassword")}
                  className="text-sm text-[#15B46A] hover:text-[#0F9456] font-medium"
                >
                  Forgot password?
                </a>
              </div>

              <Button 
                type="submit" 
                size="lg" 
                className="w-full bg-gradient-to-r from-[#15B46A] to-[#0F9456] hover:from-[#0F9456] hover:to-[#15B46A] text-white font-semibold shadow-lg py-6 text-lg"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  <>
                    <LogIn className="w-5 h-5 mr-2" />
                    Sign In
                  </>
                )}
              </Button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-gray-600">
                Don't have an account?{" "}
                <a 
                  href={createPageUrl("Register")} 
                  className="text-[#15B46A] hover:text-[#0F9456] font-semibold"
                >
                  Sign Up
                </a>
              </p>
            </div>

            <div className="mt-6 pt-6 border-t border-gray-200">
              <p className="text-xs text-gray-500 text-center">
                🔒 Your password is encrypted and secure
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}