
import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { createPageUrl } from "@/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Eye, EyeOff, Loader2, LogIn, User, Car, Building2, Users, Mail, Phone } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { HelpCircle, Key, ShieldAlert, Info } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function UniversalLogin() {
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [detectedRole, setDetectedRole] = useState(null);
  const [loginData, setLoginData] = useState({
    identifier: "", // Email or phone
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
      partner: "PartnerDashboard"
    };
    window.location.href = createPageUrl(dashboards[role] || "UserDashboard");
  };

  // Auto-detect role when user types email/phone (NO ERRORS, SOLO DETECCIÓN)
  const handleIdentifierChange = async (value) => {
    setLoginData({...loginData, identifier: value});
    
    // Clear any previous error messages when user starts typing
    if (message.text) {
      setMessage({ type: '', text: '' });
    }
    
    if (value.length < 3) {
      setDetectedRole(null);
      return;
    }

    // Debounce the detection
    if (window.identifierTimeout) clearTimeout(window.identifierTimeout);
    
    window.identifierTimeout = setTimeout(async () => {
      await detectUserRole(value);
    }, 500);
  };

  const detectUserRole = async (identifier) => {
    if (!identifier || identifier.length < 3) return;
    
    setChecking(true);
    try {
      // Make email case-insensitive and trim whitespace
      const searchIdentifier = identifier.includes('@') ? identifier.toLowerCase().trim() : identifier.trim();
      
      const users = await base44.asServiceRole.entities.User.filter({
        $or: [
          { email: searchIdentifier },
          { phone: identifier.trim() }
        ]
      });

      if (users && users.length > 0) {
        const user = users[0];
        setDetectedRole({
          role: user.role,
          email: user.email,
          full_name: user.full_name
        });
      } else {
        setDetectedRole(null);
      }
    } catch (error) {
      console.error('Error detecting user:', error);
      setDetectedRole(null);
    } finally {
      setChecking(false);
    }
  };

  const getRoleIcon = (role) => {
    const icons = {
      user: User,
      driver: Car,
      corporate: Building2,
      partner: Users,
      hotel: Building2,
      dispatcher: Users
    };
    return icons[role] || User;
  };

  const getRoleLabel = (role) => {
    const labels = {
      user: "Passenger",
      driver: "Driver",
      corporate: "Corporate",
      partner: "Partner",
      hotel: "Hotel",
      dispatcher: "Dispatcher"
    };
    return labels[role] || "User";
  };

  const getRoleColor = (role) => {
    const colors = {
      user: "bg-blue-500",
      driver: "bg-green-500",
      corporate: "bg-purple-500",
      partner: "bg-orange-500",
      hotel: "bg-pink-500",
      dispatcher: "bg-indigo-500"
    };
    return colors[role] || "bg-gray-500";
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      console.log('🔐 Login attempt for:', loginData.identifier);
      
      // Make email case-insensitive and trim whitespace
      const searchIdentifier = loginData.identifier.includes('@') 
        ? loginData.identifier.toLowerCase().trim() 
        : loginData.identifier.trim();
      
      // Find user by email or phone
      const users = await base44.asServiceRole.entities.User.filter({
        $or: [
          { email: searchIdentifier },
          { phone: loginData.identifier.trim() }
        ]
      });

      console.log('👤 Users found:', users?.length);

      if (!users || users.length === 0) {
        setMessage({ 
          type: 'error', 
          text: '❌ Email or phone not found. Please sign up first.' 
        });
        setLoading(false);
        return;
      }

      const user = users[0];
      console.log('✅ User found:', user.email, 'Role:', user.role, 'Status:', user.status);

      // Check if user has a password set
      if (!user.password) {
        console.log('⚠️ No password set for user');
        setMessage({ 
          type: 'error', 
          text: '❌ This account was created with social login. Please use Google/Facebook login instead.' 
        });
        setLoading(false);
        return;
      }

      // Hash password with SHA-256 (same as registration)
      const encoder = new TextEncoder();
      const data = encoder.encode(loginData.password);
      const hashBuffer = await crypto.subtle.digest('SHA-256', data);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      const hashedPassword = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');

      console.log('🔑 Password hashed');

      // Verify password
      if (user.password !== hashedPassword) {
        console.log('❌ Password mismatch');
        setMessage({ 
          type: 'error', 
          text: '❌ Incorrect password. Please try again or use "Forgot Password".' 
        });
        setLoading(false);
        return;
      }

      console.log('✅ Password verified');

      // Check account status
      if (user.status === 'suspended') {
        console.log('⚠️ Account suspended');
        setMessage({ 
          type: 'error', 
          text: '❌ Your account has been suspended. Please contact support at support@joltcab.com' 
        });
        setLoading(false);
        return;
      }

      if (user.status === 'pending') {
        console.log('⏳ Account pending verification');
        setMessage({ 
          type: 'warning', 
          text: '⏳ Your account is pending verification. Redirecting to verification...' 
        });
        setTimeout(() => {
          window.location.href = createPageUrl("CompleteVerification") + `?email=${user.email}`;
        }, 2000);
        return;
      }

      console.log('🚀 Attempting base44.auth.login...');

      // Login successful - try to use base44.auth.login
      try {
        await base44.auth.login(user.email, loginData.password);
        console.log('✅ base44.auth.login successful');
      } catch (authError) {
        console.log('⚠️ base44.auth.login failed, using workaround:', authError);
        // Workaround: Store user info temporarily
        localStorage.setItem('joltcab_user', JSON.stringify(user));
      }

      setMessage({ 
        type: 'success', 
        text: '✅ Login successful! Redirecting to your dashboard...' 
      });

      console.log('🎉 Login complete, redirecting to dashboard...');

      setTimeout(() => {
        redirectToDashboard(user.role);
      }, 1000);

    } catch (error) {
      console.error('❌ Login error:', error);
      console.error('Error details:', {
        message: error.message,
        stack: error.stack,
        response: error.response
      });
      
      setMessage({ 
        type: 'error', 
        text: `❌ Login failed: ${error.message}. Please try again or contact support.` 
      });
      setLoading(false);
    }
  };

  const handleRecoveryOption = (option) => {
    switch(option) {
      case 'email':
        window.location.href = createPageUrl("ForgotPassword");
        break;
      case 'passkey':
        alert('Passkey authentication coming soon!');
        break;
      case 'recover':
        alert('Account recovery coming soon!');
        break;
      case 'tips':
        alert('Recovery Tips:\n\n1. Check your email spam folder\n2. Try the email you used during registration\n3. Contact support: support@joltcab.com');
        break;
    }
  };

  const getIdentifierIcon = () => {
    if (!loginData.identifier) return Mail;
    if (loginData.identifier.includes('@')) return Mail;
    return Phone;
  };

  const IdentifierIcon = getIdentifierIcon();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-2xl">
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
                  onChange={(e) => handleIdentifierChange(e.target.value)}
                  placeholder="your@email.com or +1234567890"
                  required
                  disabled={loading}
                  className="text-lg py-6 pl-11"
                />
                {checking && (
                  <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#15B46A] animate-spin" />
                )}
              </div>
              
              {/* Role Detection Badge */}
              {detectedRole && (
                <div className="flex items-center gap-2 mt-2 p-3 bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-lg">
                  <div className={`w-8 h-8 ${getRoleColor(detectedRole.role)} rounded-full flex items-center justify-center`}>
                    {React.createElement(getRoleIcon(detectedRole.role), { className: "w-4 h-4 text-white" })}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-gray-900">
                      {detectedRole.full_name || 'Account Found'}
                    </p>
                    <p className="text-xs text-gray-600">
                      {getRoleLabel(detectedRole.role)} Account
                    </p>
                  </div>
                  <Badge className="bg-green-500 text-white">
                    ✓ Found
                  </Badge>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={loginData.password}
                  onChange={(e) => setLoginData({...loginData, password: e.target.value})}
                  placeholder="Enter your password"
                  required
                  disabled={loading}
                  className="text-lg py-6 pr-11"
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

            {/* Forgot Password + More Options */}
            <div className="flex items-center justify-between">
              <a 
                href={createPageUrl("ForgotPassword")}
                className="text-sm text-[#15B46A] hover:text-[#0F9456] font-medium"
              >
                ¿Olvidó la contraseña?
              </a>

              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="ghost" size="sm" className="text-sm text-gray-600 hover:text-gray-900">
                    <HelpCircle className="w-4 h-4 mr-1" />
                    More options
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-72 p-0" align="end">
                  <div className="p-4 border-b border-gray-200">
                    <h3 className="font-semibold text-gray-900 mb-1">
                      Choose another way to verify
                    </h3>
                    <p className="text-xs text-gray-500">
                      Select an alternative method to access your account
                    </p>
                  </div>
                  
                  <div className="py-2">
                    <button
                      onClick={() => handleRecoveryOption('email')}
                      className="w-full px-4 py-3 flex items-center gap-3 hover:bg-gray-50 transition-colors text-left"
                    >
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <Mail className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 text-sm">Email</p>
                        <p className="text-xs text-gray-500">Reset via email link</p>
                      </div>
                    </button>

                    <button
                      onClick={() => handleRecoveryOption('passkey')}
                      className="w-full px-4 py-3 flex items-center gap-3 hover:bg-gray-50 transition-colors text-left"
                    >
                      <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                        <Key className="w-5 h-5 text-green-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 text-sm">Passkey</p>
                        <p className="text-xs text-gray-500">Use your passkey</p>
                      </div>
                    </button>

                    <div className="border-t border-gray-200 my-2"></div>

                    <button
                      onClick={() => handleRecoveryOption('recover')}
                      className="w-full px-4 py-3 flex items-center gap-3 hover:bg-gray-50 transition-colors text-left"
                    >
                      <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                        <ShieldAlert className="w-5 h-5 text-purple-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 text-sm">Recover your account</p>
                        <p className="text-xs text-gray-500">Security questions & verification</p>
                      </div>
                    </button>

                    <button
                      onClick={() => handleRecoveryOption('tips')}
                      className="w-full px-4 py-3 flex items-center gap-3 hover:bg-gray-50 transition-colors text-left"
                    >
                      <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
                        <Info className="w-5 h-5 text-orange-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 text-sm">More tips to recover</p>
                        <p className="text-xs text-gray-500">Helpful recovery information</p>
                      </div>
                    </button>
                  </div>
                </PopoverContent>
              </Popover>
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-[#15B46A] to-[#0F9456] hover:from-[#0F9456] hover:to-[#0D7A48] text-white py-6 text-lg font-semibold disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  <LogIn className="w-5 h-5 mr-2" />
                  Sign In {detectedRole && `as ${getRoleLabel(detectedRole.role)}`}
                </>
              )}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              Don't have an account?{' '}
              <a 
                href={createPageUrl("UniversalSignUp")} 
                className="text-[#15B46A] hover:text-[#0F9456] font-semibold"
              >
                Sign Up
              </a>
            </p>
          </div>

          <div className="mt-4 text-center">
            <a 
              href={createPageUrl("Home")} 
              className="text-sm text-gray-500 hover:text-gray-700"
            >
              ← Back to Home
            </a>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
