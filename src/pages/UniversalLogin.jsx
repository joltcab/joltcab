import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { createPageUrl } from "@/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Eye, EyeOff, Loader2, LogIn, ArrowRight } from "lucide-react";

export default function UniversalLogin() {
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [formData, setFormData] = useState({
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
      // Not logged in, continue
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
    
    if (!formData.identifier || !formData.password) {
      setMessage({ type: 'error', text: 'Please fill in all fields' });
      return;
    }

    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      console.log('🔐 Attempting login for:', formData.identifier);

      // Hash password
      const encoder = new TextEncoder();
      const data = encoder.encode(formData.password);
      const hashBuffer = await crypto.subtle.digest('SHA-256', data);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      const hashedPassword = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');

      // Search for user by email or phone
      const searchIdentifier = formData.identifier.includes('@') 
        ? formData.identifier.toLowerCase().trim() 
        : formData.identifier.trim();
      
      console.log('🔍 Searching for user:', searchIdentifier);
      
      const users = await base44.asServiceRole.entities.User.filter({
        $or: [
          { email: searchIdentifier },
          { phone: formData.identifier.trim() }
        ]
      });

      console.log('📊 Users found:', users?.length || 0);

      if (!users || users.length === 0) {
        throw new Error('User not found');
      }

      const user = users[0];
      console.log('👤 User found:', user.email, 'Role:', user.role);

      // Check if user has a password
      if (!user.password) {
        throw new Error('No password set. Please use social login.');
      }

      // Verify password
      if (user.password !== hashedPassword) {
        throw new Error('Invalid password');
      }

      console.log('✅ Password verified');

      // Check account status
      if (user.status === 'suspended') {
        throw new Error('Account suspended');
      }

      if (user.status === 'pending') {
        throw new Error('Account pending verification');
      }

      console.log('✅ Login successful');

      // Guardar usuario en localStorage como sesión temporal
      localStorage.setItem('joltcab_user', JSON.stringify({
        id: user.id,
        email: user.email,
        full_name: user.full_name,
        phone: user.phone,
        role: user.role,
        status: user.status
      }));

      setMessage({ 
        type: 'success', 
        text: '✅ Login successful! Redirecting...' 
      });

      setTimeout(() => {
        redirectToDashboard(user.role);
      }, 1000);

    } catch (error) {
      console.error('❌ Login error:', error);
      
      let errorMsg = 'Invalid credentials. Please try again.';
      
      if (error.message.includes('User not found')) {
        errorMsg = '❌ Account not found. Please sign up first.';
      } else if (error.message.includes('Invalid password')) {
        errorMsg = '❌ Invalid password';
      } else if (error.message.includes('Account suspended')) {
        errorMsg = '❌ Your account has been suspended. Contact support.';
      } else if (error.message.includes('Account pending')) {
        errorMsg = '❌ Your account is pending verification.';
      } else if (error.message.includes('No password set')) {
        errorMsg = '❌ Please use social login for this account.';
      } else {
        errorMsg = `❌ ${error.message}`;
      }
      
      setMessage({ type: 'error', text: errorMsg });
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Card className="shadow-2xl">
          <CardHeader className="text-center pb-6">
            <img
              src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68f7eae9d9887c2ac98e6d49/870b77da8_LogoAppjolt26.png"
              alt="JoltCab"
              className="h-20 w-20 mx-auto rounded-2xl shadow-lg mb-4"
            />
            <CardTitle className="text-3xl font-bold text-gray-900">
              Welcome Back
            </CardTitle>
            <p className="text-gray-600 mt-2">Sign in to continue to JoltCab</p>
          </CardHeader>

          <CardContent>
            {message.text && (
              <Alert className={`mb-6 ${
                message.type === 'success' 
                  ? 'bg-green-50 border-green-200 text-green-800' 
                  : 'bg-red-50 border-red-200 text-red-800'
              }`}>
                <AlertDescription>{message.text}</AlertDescription>
              </Alert>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="identifier">Email or Phone Number</Label>
                <Input
                  id="identifier"
                  type="text"
                  value={formData.identifier}
                  onChange={(e) => setFormData({...formData, identifier: e.target.value})}
                  placeholder="your@email.com or +1234567890"
                  required
                  disabled={loading}
                  className="text-lg py-6"
                  autoComplete="username"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Password</Label>
                  <a 
                    href={createPageUrl("ForgotPassword")} 
                    className="text-sm text-[#15B46A] hover:text-[#0F9456]"
                  >
                    Forgot password?
                  </a>
                </div>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={formData.password}
                    onChange={(e) => setFormData({...formData, password: e.target.value})}
                    placeholder="Enter your password"
                    required
                    disabled={loading}
                    className="text-lg py-6 pr-11"
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                    disabled={loading}
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <Button 
                type="submit" 
                size="lg" 
                className="w-full bg-[#15B46A] hover:bg-[#0F9456] text-white font-semibold shadow-lg py-6 text-lg"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Signing In...
                  </>
                ) : (
                  <>
                    <LogIn className="w-5 h-5 mr-2" />
                    Sign In
                    <ArrowRight className="w-5 h-5 ml-2" />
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
                By signing in, you agree to JoltCab's{" "}
                <a href="#" className="text-[#15B46A] hover:underline">Terms of Service</a>
                {" "}and{" "}
                <a href="#" className="text-[#15B46A] hover:underline">Privacy Policy</a>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}