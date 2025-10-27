import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { createPageUrl } from "@/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Radio, Eye, EyeOff, CheckCircle, Loader2 } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useQuery } from "@tanstack/react-query";

export default function DispatcherLogin() {
  const [activeTab, setActiveTab] = useState("login");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [showPassword, setShowPassword] = useState(false);

  // Login form
  const [loginData, setLoginData] = useState({
    email: "",
    password: ""
  });

  // Signup form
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center p-4">
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wMyI+PHBhdGggZD0iTTM2IDE2YzAtNi42MjcgNS4zNzMtMTIgMTItMTJzMTIgNS4zNzMgMTIgMTItNS4zNzMgMTItMTIgMTItMTItNS4zNzMtMTItMTJ6bS0yNCAwYzAtNi42MjcgNS4zNzMtMTIgMTItMTJzMTIgNS4zNzMgMTIgMTItNS4zNzMgMTItMTIgMTItMTItNS4zNzMtMTItMTJ6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-20"></div>

      <div className="w-full max-w-md relative z-10">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-gray-700 to-gray-900 rounded-full mb-4 shadow-2xl">
            <Radio className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">Dispatcher Portal</h1>
          <p className="text-gray-400">Manage rides and coordinate drivers</p>
        </div>

        <Card className="border-gray-700 bg-gray-800/50 backdrop-blur-sm shadow-2xl">
          <CardHeader>
            <CardTitle className="text-center text-2xl text-white">
              {activeTab === 'login' ? 'Login to Your Account' : 'Create Dispatcher Account'}
            </CardTitle>
          </CardHeader>

          <CardContent>
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-2 bg-gray-700">
                <TabsTrigger value="login" className="data-[state=active]:bg-gray-900 data-[state=active]:text-white">
                  Login
                </TabsTrigger>
                <TabsTrigger value="signup" className="data-[state=active]:bg-gray-900 data-[state=active]:text-white">
                  Sign Up
                </TabsTrigger>
              </TabsList>

              {/* Message */}
              {message.text && (
                <Alert className={`mt-4 ${
                  message.type === 'success' ? 'bg-green-900/20 border-green-700 text-green-300' : 
                  message.type === 'warning' ? 'bg-yellow-900/20 border-yellow-700 text-yellow-300' :
                  'bg-red-900/20 border-red-700 text-red-300'
                }`}>
                  <AlertDescription>{message.text}</AlertDescription>
                </Alert>
              )}

              {/* LOGIN TAB */}
              <TabsContent value="login" className="space-y-4 mt-6">
                <form onSubmit={handleLogin} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="login-email" className="text-gray-300">Email</Label>
                    <Input
                      id="login-email"
                      type="email"
                      value={loginData.email}
                      onChange={(e) => setLoginData({...loginData, email: e.target.value})}
                      placeholder="your@email.com"
                      required
                      className="bg-gray-700 border-gray-600 text-white"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="login-password" className="text-gray-300">Password</Label>
                    <div className="relative">
                      <Input
                        id="login-password"
                        type={showPassword ? "text" : "password"}
                        value={loginData.password}
                        onChange={(e) => setLoginData({...loginData, password: e.target.value})}
                        placeholder="••••••••"
                        required
                        className="bg-gray-700 border-gray-600 text-white pr-10"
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
                    disabled={loading}
                    className="w-full bg-gray-900 hover:bg-gray-800 text-white py-6 text-lg"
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
              </TabsContent>

              {/* SIGNUP TAB */}
              <TabsContent value="signup" className="space-y-4 mt-6">
                <form onSubmit={handleSignup} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="first-name" className="text-gray-300">First Name *</Label>
                      <Input
                        id="first-name"
                        value={signupData.first_name}
                        onChange={(e) => setSignupData({...signupData, first_name: e.target.value})}
                        placeholder="John"
                        required
                        className="bg-gray-700 border-gray-600 text-white"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="last-name" className="text-gray-300">Last Name *</Label>
                      <Input
                        id="last-name"
                        value={signupData.last_name}
                        onChange={(e) => setSignupData({...signupData, last_name: e.target.value})}
                        placeholder="Doe"
                        required
                        className="bg-gray-700 border-gray-600 text-white"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="signup-email" className="text-gray-300">Email *</Label>
                    <Input
                      id="signup-email"
                      type="email"
                      value={signupData.email}
                      onChange={(e) => setSignupData({...signupData, email: e.target.value})}
                      placeholder="your@email.com"
                      required
                      className="bg-gray-700 border-gray-600 text-white"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="country" className="text-gray-300">Country *</Label>
                    <Select
                      value={signupData.country}
                      onValueChange={(value) => setSignupData({...signupData, country: value})}
                      required
                    >
                      <SelectTrigger className="bg-gray-700 border-gray-600 text-white">
                        <SelectValue placeholder="Select country" />
                      </SelectTrigger>
                      <SelectContent>
                        {countries.map((country) => (
                          <SelectItem key={country.id} value={country.name}>
                            {country.country_code} {country.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone" className="text-gray-300">Phone Number *</Label>
                    <Input
                      id="phone"
                      type="tel"
                      value={signupData.phone}
                      onChange={(e) => {
                        const value = e.target.value.replace(/\D/g, '');
                        setSignupData({...signupData, phone: value});
                      }}
                      placeholder="1234567890"
                      required
                      maxLength={15}
                      className="bg-gray-700 border-gray-600 text-white"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="city" className="text-gray-300">City (Optional)</Label>
                    <Input
                      id="city"
                      value={signupData.city}
                      onChange={(e) => setSignupData({...signupData, city: e.target.value})}
                      placeholder="New York"
                      className="bg-gray-700 border-gray-600 text-white"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="signup-password" className="text-gray-300">Password *</Label>
                    <Input
                      id="signup-password"
                      type="password"
                      value={signupData.password}
                      onChange={(e) => setSignupData({...signupData, password: e.target.value})}
                      placeholder="Minimum 6 characters"
                      required
                      minLength={6}
                      className="bg-gray-700 border-gray-600 text-white"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="confirm-password" className="text-gray-300">Confirm Password *</Label>
                    <Input
                      id="confirm-password"
                      type="password"
                      value={signupData.confirm_password}
                      onChange={(e) => setSignupData({...signupData, confirm_password: e.target.value})}
                      placeholder="Repeat password"
                      required
                      className="bg-gray-700 border-gray-600 text-white"
                    />
                  </div>

                  <Button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-gray-900 hover:bg-gray-800 text-white py-6 text-lg"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                        Creating Account...
                      </>
                    ) : (
                      <>
                        <CheckCircle className="w-5 h-5 mr-2" />
                        Create Account
                      </>
                    )}
                  </Button>
                </form>
              </TabsContent>
            </Tabs>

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

        <p className="text-center text-gray-500 text-sm mt-6">
          Need help? Contact support at support@joltcab.com
        </p>
      </div>
    </div>
  );
}