
import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { createPageUrl } from "@/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Shield, Eye, EyeOff, Loader2, HelpCircle, Mail, Key, ShieldAlert, Info } from "lucide-react";

const GOOGLE_CLIENT_ID = "35513520310-r5e8icrh7sskn90rldamn3javjfdjdf7.apps.googleusercontent.com";

export default function Admin() {
  const [loading, setLoading] = useState(true);
  const [loggingIn, setLoggingIn] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [googleReady, setGoogleReady] = useState(false);
  const [loginData, setLoginData] = useState({
    email: "",
    password: ""
  });

  useEffect(() => {
    checkAuth();
    loadGoogleScript();
  }, []);

  const loadGoogleScript = () => {
    console.log('🔧 Loading Google Sign-In script...');
    console.log('🔑 Client ID:', GOOGLE_CLIENT_ID);
    
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => {
      console.log('✅ Google script loaded');
      // Wait a bit for DOM to be ready
      setTimeout(() => {
        initializeGoogleSignIn();
      }, 500);
    };
    script.onerror = () => {
      console.error('❌ Failed to load Google script');
    };
    document.body.appendChild(script);
  };

  const initializeGoogleSignIn = (retryCount = 0) => {
    console.log('🔧 Initializing Google Sign-In... (attempt', retryCount + 1, ')');
    
    if (!window.google) {
      console.error('❌ window.google not available');
      if (retryCount < 5) {
        setTimeout(() => initializeGoogleSignIn(retryCount + 1), 500);
      }
      return;
    }

    const buttonDiv = document.getElementById("googleSignInButton");
    if (!buttonDiv) {
      console.error('❌ googleSignInButton div not found');
      if (retryCount < 5) {
        setTimeout(() => initializeGoogleSignIn(retryCount + 1), 500);
      }
      return;
    }

    try {
      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: handleGoogleResponse,
      });

      console.log('✅ Google initialized, rendering button...');

      window.google.accounts.id.renderButton(
        buttonDiv,
        { 
          theme: "filled_black", 
          size: "large",
          width: "100%",
          text: "signin_with",
          shape: "rectangular"
        }
      );
      
      setGoogleReady(true);
      console.log('✅ Google Sign-In button rendered');
    } catch (error) {
      console.error('❌ Error initializing Google Sign-In:', error);
      if (retryCount < 5) {
        setTimeout(() => initializeGoogleSignIn(retryCount + 1), 500);
      }
    }
  };

  const handleGoogleResponse = async (response) => {
    console.log('🔐 Google credential received');
    setLoggingIn(true);
    setMessage({ type: '', text: '' });

    try {
      const decoded = JSON.parse(atob(response.credential.split('.')[1]));
      console.log('👤 Decoded Google user:', decoded);

      const result = await base44.functions.invoke('adminSocialLogin', {
        id_token: response.credential,
        login_by: 'google',
        email: decoded.email,
        first_name: decoded.given_name || '',
        last_name: decoded.family_name || '',
        avatar: decoded.picture || ''
      });

      console.log('📡 Admin social login response:', result.data);

      if (!result.data?.success) {
        setMessage({ 
          type: 'error', 
          text: result.data?.error || '❌ Failed to login with Google' 
        });
        setLoggingIn(false);
        return;
      }

      const adminData = result.data.admin;

      if (adminData.type !== 0 && adminData.type !== 1) {
        setMessage({ 
          type: 'error', 
          text: '❌ This account is not registered as an administrator' 
        });
        setLoggingIn(false);
        return;
      }

      localStorage.setItem('joltcab_admin', JSON.stringify(adminData));
      localStorage.setItem('joltcab_admin_token', response.credential);

      setMessage({ 
        type: 'success', 
        text: '✅ Login successful! Redirecting...' 
      });

      setTimeout(() => {
        window.location.href = createPageUrl("AdminPanel");
      }, 1000);

    } catch (error) {
      console.error('❌ Google login error:', error);
      setMessage({ 
        type: 'error', 
        text: '❌ Failed to login with Google. Please try again.' 
      });
      setLoggingIn(false);
    }
  };

  const handleRecoveryOption = (option) => {
    switch(option) {
      case 'email':
        window.location.href = createPageUrl("ForgotPassword") + "?role=admin";
        break;
      case 'passkey':
        alert('Passkey authentication coming soon!');
        break;
      case 'recover':
        window.location.href = createPageUrl("AccountRecovery") + "?role=admin";
        break;
      case 'tips':
        alert('Recovery Tips:\n\n1. Check your email spam folder\n2. Try the email you registered with\n3. Contact tech support if needed: admin@joltcab.com');
        break;
      default:
        break;
    }
  };

  const checkAuth = async () => {
    try {
      const adminData = localStorage.getItem('joltcab_admin');
      if (adminData) {
        const admin = JSON.parse(adminData);
        console.log('✅ Admin already logged in:', admin.email);
        window.location.href = createPageUrl("AdminPanel");
        return;
      }

      const user = await base44.auth.me();
      
      if (user && user.role === 'admin') {
        window.location.href = createPageUrl("AdminPanel");
      } else if (user) {
        setMessage({ 
          type: 'error', 
          text: '❌ Access denied. Admin privileges required.' 
        });
        setLoading(false);
      } else {
        setLoading(false);
      }
    } catch (error) {
      setLoading(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoggingIn(true);
    setMessage({ type: '', text: '' });

    try {
      await base44.auth.login(loginData.email, loginData.password);

      const user = await base44.auth.me();
      
      if (user.role !== 'admin') {
        await base44.auth.logout();
        setMessage({ 
          type: 'error', 
          text: '❌ Access denied. Admin privileges required.' 
        });
        setLoggingIn(false);
        return;
      }

      window.location.href = createPageUrl("AdminPanel");

    } catch (error) {
      console.error("Admin login error:", error);
      setMessage({ 
        type: 'error', 
        text: '❌ Invalid email or password' 
      });
      setLoggingIn(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-white animate-spin mx-auto mb-4" />
          <p className="text-white">Checking authentication...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wMyI+PHBhdGggZD0iTTM2IDE2YzAtNi42MjcgNS4zNzMtMTIgMTItMTJzMTIgNS4zNzMgMTIgMTItNS4zNzMgMTItMTIgMTItMTItNS4zNzMtMTItMTJ6bS0yNCAwYzAtNi42MjcgNS4zNzMtMTIgMTItMTJzMTIgNS4zNzMgMTIgMTItNS4zNzMgMTItMTIgMTItMTItNS4zNzMtMTItMTJ6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-20"></div>

      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-red-600 to-red-800 rounded-full mb-4 shadow-2xl">
            <Shield className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">Admin Access</h1>
          <p className="text-gray-400">JoltCab Administration Portal</p>
        </div>

        <Card className="border-red-900 bg-gray-800/50 backdrop-blur-sm shadow-2xl">
          <CardHeader>
            <CardTitle className="text-center text-2xl text-white">
              Administrator Login
            </CardTitle>
          </CardHeader>

          <CardContent>
            {message.text && (
              <Alert className={`mb-6 ${
                message.type === 'success' ? 'bg-green-900/20 border-green-700 text-green-300' : 
                'bg-red-900/20 border-red-700 text-red-300'
              }`}>
                <AlertDescription>{message.text}</AlertDescription>
              </Alert>
            )}

            <div className="mb-6">
              <div id="googleSignInButton" className="flex justify-center"></div>
              {!googleReady && (
                <p className="text-gray-400 text-xs text-center mt-2">Loading Google Sign-In...</p>
              )}
            </div>

            <div className="relative mb-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-600"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-gray-800 text-gray-400">Or continue with email</span>
              </div>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-gray-300">Admin Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={loginData.email}
                  onChange={(e) => setLoginData({...loginData, email: e.target.value})}
                  placeholder="admin@joltcab.com"
                  required
                  className="bg-gray-700 border-gray-600 text-white"
                  autoComplete="username"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-gray-300">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={loginData.password}
                    onChange={(e) => setLoginData({...loginData, password: e.target.value})}
                    placeholder="••••••••"
                    required
                    className="bg-gray-700 border-gray-600 text-white pr-10"
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Forgot Password + More Options */}
              <div className="flex items-center justify-between">
                <a 
                  href={createPageUrl("ForgotPassword") + "?role=admin"}
                  className="text-sm text-red-400 hover:text-red-300 font-medium"
                >
                  ¿Olvidó la contraseña?
                </a>

                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="ghost" size="sm" className="text-sm text-gray-400 hover:text-white">
                      <HelpCircle className="w-4 h-4 mr-1" />
                      More options
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-72 p-0 bg-gray-800 border-gray-700" align="end">
                    <div className="p-4 border-b border-gray-700">
                      <h3 className="font-semibold text-white mb-1">
                        Choose another way to verify
                      </h3>
                      <p className="text-xs text-gray-400">
                        Select an alternative method to access your account
                      </p>
                    </div>
                    
                    <div className="py-2">
                      <button
                        type="button"
                        onClick={() => handleRecoveryOption('email')}
                        className="w-full px-4 py-3 flex items-center gap-3 hover:bg-gray-700 transition-colors text-left"
                      >
                        <div className="w-10 h-10 bg-blue-900/50 rounded-full flex items-center justify-center">
                          <Mail className="w-5 h-5 text-blue-400" />
                        </div>
                        <div>
                          <p className="font-medium text-white text-sm">Email</p>
                          <p className="text-xs text-gray-400">Reset via email link</p>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleRecoveryOption('passkey')}
                        className="w-full px-4 py-3 flex items-center gap-3 hover:bg-gray-700 transition-colors text-left"
                      >
                        <div className="w-10 h-10 bg-green-900/50 rounded-full flex items-center justify-center">
                          <Key className="w-5 h-5 text-green-400" />
                        </div>
                        <div>
                          <p className="font-medium text-white text-sm">Passkey</p>
                          <p className="text-xs text-gray-400">Use your passkey</p>
                        </div>
                      </button>

                      <div className="border-t border-gray-700 my-2"></div>

                      <button
                        type="button"
                        onClick={() => handleRecoveryOption('recover')}
                        className="w-full px-4 py-3 flex items-center gap-3 hover:bg-gray-700 transition-colors text-left"
                      >
                        <div className="w-10 h-10 bg-purple-900/50 rounded-full flex items-center justify-center">
                          <ShieldAlert className="w-5 h-5 text-purple-400" />
                        </div>
                        <div>
                          <p className="font-medium text-white text-sm">Recover your account</p>
                          <p className="text-xs text-gray-400">Security questions & verification</p>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleRecoveryOption('tips')}
                        className="w-full px-4 py-3 flex items-center gap-3 hover:bg-gray-700 transition-colors text-left"
                      >
                        <div className="w-10 h-10 bg-orange-900/50 rounded-full flex items-center justify-center">
                          <Info className="w-5 h-5 text-orange-400" />
                        </div>
                        <div>
                          <p className="font-medium text-white text-sm">More tips to recover</p>
                          <p className="text-xs text-gray-400">Helpful recovery information</p>
                        </div>
                      </button>
                    </div>
                  </PopoverContent>
                </Popover>
              </div>

              <Button
                type="submit"
                disabled={loggingIn}
                className="w-full bg-red-600 hover:bg-red-700 text-white py-6 text-lg font-semibold"
              >
                {loggingIn ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Authenticating...
                  </>
                ) : (
                  <>
                    <Shield className="w-5 h-5 mr-2" />
                    Access Admin Panel
                  </>
                )}
              </Button>
            </form>

            <div className="mt-6 text-center">
              <a 
                href={createPageUrl("Home")} 
                className="text-sm text-gray-400 hover:text-white transition-colors"
              >
                ← Back to Home
              </a>
            </div>
          </CardContent>
        </Card>

        <div className="mt-6 p-4 bg-red-900/20 border border-red-800 rounded-lg">
          <p className="text-red-300 text-sm text-center">
            <Shield className="w-4 h-4 inline mr-2" />
            This area is restricted to authorized administrators only
          </p>
        </div>
      </div>
    </div>
  );
}
