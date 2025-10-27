
import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { createPageUrl } from "@/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Shield, Eye, EyeOff, Loader2 } from "lucide-react";

const GOOGLE_CLIENT_ID = "YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com"; // ⚠️ DEBE SER CONFIGURADO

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
    
    // Check if Client ID is configured
    if (GOOGLE_CLIENT_ID.includes('YOUR_GOOGLE_CLIENT_ID')) {
      console.warn('⚠️ Google Client ID not configured');
      setGoogleReady(false);
      return;
    }

    // Load Google Identity Services
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => {
      console.log('✅ Google script loaded');
      initializeGoogleSignIn();
    };
    script.onerror = () => {
      console.error('❌ Failed to load Google script');
    };
    document.body.appendChild(script);
  };

  const initializeGoogleSignIn = () => {
    console.log('🔧 Initializing Google Sign-In...');
    
    if (window.google) {
      try {
        window.google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: handleGoogleResponse,
        });

        console.log('✅ Google initialized, rendering button...');

        // Render the button
        const buttonDiv = document.getElementById("googleSignInButton");
        if (buttonDiv) {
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
        } else {
          console.error('❌ googleSignInButton div not found');
        }
      } catch (error) {
        console.error('❌ Error initializing Google Sign-In:', error);
      }
    } else {
      console.error('❌ window.google not available');
    }
  };

  const handleGoogleResponse = async (response) => {
    console.log('🔐 Google credential received');
    setLoggingIn(true);
    setMessage({ type: '', text: '' });

    try {
      // Decode JWT to get user info
      const decoded = JSON.parse(atob(response.credential.split('.')[1]));
      console.log('👤 Decoded Google user:', decoded);

      // Call admin social login function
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

      // Check admin type
      if (adminData.type !== 0 && adminData.type !== 1) {
        setMessage({ 
          type: 'error', 
          text: '❌ This account is not registered as an administrator' 
        });
        setLoggingIn(false);
        return;
      }

      // Create a session token (store admin data in localStorage)
      localStorage.setItem('joltcab_admin', JSON.stringify(adminData));
      localStorage.setItem('joltcab_admin_token', response.credential);

      // Success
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

  const checkAuth = async () => {
    try {
      // Check if admin is logged in via Google (localStorage)
      const adminData = localStorage.getItem('joltcab_admin');
      if (adminData) {
        const admin = JSON.parse(adminData);
        console.log('✅ Admin already logged in:', admin.email);
        window.location.href = createPageUrl("AdminPanel");
        return;
      }

      // Check if logged in as regular user with admin role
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
      // Try admin login function first
      const result = await base44.functions.invoke('adminLogin', {
        username: loginData.email,
        password: loginData.password
      });

      console.log('📡 Admin login response:', result.data);

      if (!result.data?.success) {
        setMessage({ 
          type: 'error', 
          text: result.data?.error || '❌ Invalid credentials' 
        });
        setLoggingIn(false);
        return;
      }

      const adminData = result.data.admin;

      // Store admin session
      localStorage.setItem('joltcab_admin', JSON.stringify(adminData));

      // Success
      setMessage({ 
        type: 'success', 
        text: '✅ Login successful! Redirecting...' 
      });

      setTimeout(() => {
        window.location.href = createPageUrl("AdminPanel");
      }, 1000);

    } catch (error) {
      console.error("Admin login error:", error);
      
      // Fallback to base44 auth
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
      } catch (fallbackError) {
        setMessage({ 
          type: 'error', 
          text: '❌ Invalid email or password' 
        });
        setLoggingIn(false);
      }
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
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wMyI+PHBhdGggZD0iTTM2IDE2YzAtNi42MjcgNS4zNzMtMTIgMTItMTJzMTIgNS4zNzMgMTIgMTItNS4zNzMgMTItMTIgMTItMTItNS4zNzMtMTItMTJ6bS0yNCAwYzAtNi42MjcgNS4zNzMtMTIgMTItMTJzMTIgNS4zNzMgMTIgMTItNS4zNzMgMTIgMTIgMTItMTItNS4zNzMtMTItMTJ6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-20"></div>

      <div className="w-full max-w-md relative z-10">
        {/* Logo */}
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
            {/* Message */}
            {message.text && (
              <Alert className={`mb-6 ${
                message.type === 'success' ? 'bg-green-900/20 border-green-700 text-green-300' : 
                'bg-red-900/20 border-red-700 text-red-300'
              }`}>
                <AlertDescription>{message.text}</AlertDescription>
              </Alert>
            )}

            {/* Google Sign In Button */}
            {GOOGLE_CLIENT_ID.includes('YOUR_GOOGLE_CLIENT_ID') ? (
              <Alert className="mb-6 bg-yellow-900/20 border-yellow-700">
                <AlertDescription className="text-yellow-300 text-sm">
                  ⚠️ <strong>Google Sign-In not configured</strong><br/>
                  To enable Google login, add your Google Client ID in the Admin.jsx file.
                  <br/><br/>
                  <a 
                    href="https://console.cloud.google.com/apis/credentials" 
                    target="_blank" 
                    className="text-blue-400 hover:underline"
                  >
                    Get Client ID from Google Cloud Console →
                  </a>
                </AlertDescription>
              </Alert>
            ) : (
              <div className="mb-6">
                <div id="googleSignInButton" className="flex justify-center"></div>
                {!googleReady && (
                  <p className="text-gray-400 text-xs text-center mt-2">Loading Google Sign-In...</p>
                )}
              </div>
            )}

            {/* Divider */}
            <div className="relative mb-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-600"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-gray-800 text-gray-400">Or continue with email</span>
              </div>
            </div>

            {/* Email/Password Login */}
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
