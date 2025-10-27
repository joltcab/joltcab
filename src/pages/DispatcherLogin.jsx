
import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { createPageUrl } from "@/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Radio, Eye, EyeOff, Loader2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { HelpCircle, Mail, Key, ShieldAlert, Info } from "lucide-react";

export default function DispatcherLogin() {
  // The activeTab state is no longer needed as the component will only display the login form.
  // const [activeTab, setActiveTab] = useState("login");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  
  // Keep showPassword state for the login form password toggle.
  const [showPassword, setShowPassword] = useState(false);

  // Login form data remains the same.
  const [loginData, setLoginData] = useState({
    email: "",
    password: ""
  });

  // Signup form data and related query/functions are no longer part of this component's direct rendering
  // based on the provided outline which focuses solely on the login form and redirects for signup/forgot password.
  // Therefore, removing signupData, handleSignup, and countries query.
  /*
  const [signupData, setSignupData] = useState({
    first_name: "",
    last_name: "",
    email: "",
    password: "",
    confirm_password: "",
    phone: "",
    country: "",
    city: ""
  });

  const { data: countries = [] } = useQuery({
    queryKey: ['countries'],
    queryFn: () => base44.entities.Country.list(),
  });
  */

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const user = await base44.auth.me();
      if (user && user.role === 'dispatcher') {
        window.location.href = createPageUrl("DispatcherDashboard");
      }
    } catch (error) {
      // Not authenticated, stay on login page
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      // Base44 login
      await base44.auth.login(loginData.email, loginData.password);

      // Verificar que el usuario es dispatcher
      const user = await base44.auth.me();
      
      if (user.role !== 'dispatcher') {
        await base44.auth.logout();
        setMessage({ 
          type: 'error', 
          text: '❌ This account is not registered as a dispatcher.' 
        });
        setLoading(false);
        return;
      }

      // Check if dispatcher profile exists
      const profiles = await base44.entities.DispatcherProfile.filter({ 
        user_email: user.email 
      });

      if (!profiles || profiles.length === 0) {
        setMessage({ 
          type: 'error', 
          text: '❌ Dispatcher profile not found. Please contact admin.' 
        });
        setLoading(false);
        return;
      }

      const profile = profiles[0];

      if (profile.status === 'pending') {
        setMessage({ 
          type: 'warning', 
          text: '⚠️ Your account is pending approval. Please wait for admin activation.' 
        });
        setLoading(false);
        return;
      }

      if (profile.status === 'suspended') {
        setMessage({ 
          type: 'error', 
          text: '❌ Your account has been suspended. Please contact support.' 
        });
        await base44.auth.logout();
        setLoading(false);
        return;
      }

      // Success - redirect to dashboard
      window.location.href = createPageUrl("DispatcherDashboard");

    } catch (error) {
      console.error("Login error:", error);
      setMessage({ 
        type: 'error', 
        text: '❌ Invalid email or password' 
      });
      setLoading(false);
    }
  };

  const handleRecoveryOption = (option) => {
    switch(option) {
      case 'email':
        window.location.href = createPageUrl("ForgotPassword") + "?role=dispatcher";
        break;
      case 'passkey':
        alert('Passkey authentication coming soon!');
        break;
      case 'recover':
        window.location.href = createPageUrl("AccountRecovery") + "?role=dispatcher";
        break;
      case 'tips':
        alert('Recovery Tips:\n\n1. Check your email spam folder\n2. Try the email you used during registration\n3. Contact support if needed: support@joltcab.com');
        break;
    }
  };

  // handleSignup is no longer used in this component's render based on the outline.
  /*
  const handleSignup = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      // Validaciones
      if (signupData.password !== signupData.confirm_password) {
        setMessage({ type: 'error', text: '❌ Passwords do not match' });
        setLoading(false);
        return;
      }

      if (signupData.password.length < 6) {
        setMessage({ type: 'error', text: '❌ Password must be at least 6 characters' });
        setLoading(false);
        return;
      }

      if (!signupData.phone || !signupData.country) {
        setMessage({ type: 'error', text: '❌ Please fill all required fields' });
        setLoading(false);
        return;
      }

      // Register dispatcher
      const response = await base44.functions.invoke('registerDispatcher', {
        full_name: `${signupData.first_name} ${signupData.last_name}`,
        email: signupData.email,
        password: signupData.password,
        phone: signupData.phone,
        dispatcher_name: `${signupData.first_name} ${signupData.last_name}`,
        country: signupData.country,
        city: signupData.city || '',
      });

      if (response.data?.success) {
        setMessage({ 
          type: 'success', 
          text: '✅ Registration successful! Please wait for admin approval. You will receive an email when your account is activated.' 
        });
        
        // Clear form
        setSignupData({
          first_name: "",
          last_name: "",
          email: "",
          password: "",
          confirm_password: "",
          phone: "",
          country: "",
          city: ""
        });

        // Switch to login tab after 3 seconds
        setTimeout(() => {
          setActiveTab("login");
          setMessage({ type: '', text: '' });
        }, 3000);
      } else {
        setMessage({ 
          type: 'error', 
          text: `❌ ${response.data?.error || 'Registration failed'}` 
        });
      }

      setLoading(false);

    } catch (error) {
      console.error("Signup error:", error);
      setMessage({ 
        type: 'error', 
        text: `❌ ${error.message || 'Registration failed. Please try again.'}` 
      });
      setLoading(false);
    }
  };
  */

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
      {/* Background pattern is removed as per outline */}

      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="text-center pb-6">
          <div className="mx-auto w-16 h-16 bg-gradient-to-br from-gray-600 to-gray-800 rounded-full flex items-center justify-center mb-4">
            <Radio className="w-8 h-8 text-white" />
          </div>
          <CardTitle className="text-3xl font-bold text-gray-900">
            Dispatcher Login
          </CardTitle>
          <p className="text-gray-600 mt-2">Access your dispatcher dashboard</p>
        </CardHeader>

        <CardContent>
          {/* Message Alert */}
          {message.text && (
            <Alert className={`mb-6 ${
              message.type === 'success' 
                ? 'bg-green-50 border-green-200 text-green-800' 
                : message.type === 'warning'
                  ? 'bg-yellow-50 border-yellow-200 text-yellow-800' // Added warning styling for consistency
                  : 'bg-red-50 border-red-200 text-red-800'
            }`}>
              <AlertDescription>{message.text}</AlertDescription>
            </Alert>
          )}

          {/* Login Form */}
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="login-email">Email</Label>
              <Input
                id="login-email"
                type="email"
                value={loginData.email}
                onChange={(e) => setLoginData({...loginData, email: e.target.value})}
                placeholder="dispatcher@company.com"
                required
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="login-password">Password</Label>
              <div className="relative">
                <Input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  value={loginData.password}
                  onChange={(e) => setLoginData({...loginData, password: e.target.value})}
                  placeholder="Enter your password"
                  required
                  disabled={loading}
                  // Removed original styling bg-gray-700 border-gray-600 text-white as per new outline
                  className="pr-10" // Keep pr-10 for eye icon
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Forgot Password + More Options */}
            <div className="flex items-center justify-between">
              <a 
                href={createPageUrl("ForgotPassword") + "?role=dispatcher"}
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
              className="w-full bg-gradient-to-r from-gray-600 to-gray-800 hover:from-gray-700 hover:to-gray-900 text-white py-6 text-lg font-semibold"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Logging in...
                </>
              ) : (
                'Login'
              )}
            </Button>
          </form>

          {/* Register as Dispatcher Link */}
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              Don't have an account?{' '}
              <a 
                href={createPageUrl("DispatcherRegister")} 
                className="text-[#15B46A] hover:text-[#0F9456] font-semibold"
              >
                Register as Dispatcher
              </a>
            </p>
          </div>

          {/* Back to Home Link */}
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

      <p className="absolute bottom-4 text-center text-gray-500 text-sm">
        Need help? Contact support at support@joltcab.com
      </p>
    </div>
  );
}
