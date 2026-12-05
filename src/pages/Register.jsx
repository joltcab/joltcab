import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { createPageUrl } from "@/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Users, Car, Briefcase, Hotel, Radio, ArrowRight, 
  ArrowLeft, Loader2, Eye, EyeOff, CheckCircle, Handshake
} from "lucide-react";
import { motion } from "framer-motion";
import JoltCabLogo from "@/components/brand/JoltCabLogo";
import ThemeToggle from "@/components/theme/ThemeToggle";

export default function Register() {
  const [selectedRole, setSelectedRole] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    confirmPassword: "",
    full_name: "",
    phone: ""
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

  const handleGoogleSignUp = () => {
    localStorage.setItem('joltcab_pending_role', selectedRole);
    localStorage.setItem('joltcab_pending_data', JSON.stringify(formData));
    
    setLoading(true);
    base44.auth.redirectToLogin(window.location.href);
  };

  const handleEmailSignUp = async (e) => {
    e.preventDefault();
    
    if (!formData.email || !formData.password || !formData.full_name || !formData.phone) {
      setMessage({ type: 'error', text: 'Please fill in all required fields' });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setMessage({ type: 'error', text: 'Please enter a valid email address' });
      return;
    }

    if (formData.password.length < 6) {
      setMessage({ type: 'error', text: 'Password must be at least 6 characters' });
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setMessage({ type: 'error', text: 'Passwords do not match' });
      return;
    }

    setLoading(true);
    setMessage({ type: '', text: '' });

    localStorage.setItem('joltcab_pending_role', selectedRole);
    localStorage.setItem('joltcab_pending_data', JSON.stringify(formData));
    
    setMessage({ 
      type: 'error', 
      text: 'Email/password registration is not configured yet. Please use Google Sign Up.' 
    });
    setLoading(false);
  };

  const userTypes = [
    {
      id: "user",
      title: "Passenger",
      description: "Book rides and travel with ease",
      icon: Users,
      color: "from-blue-500 to-blue-600",
      bgColor: "bg-blue-50 dark:bg-blue-500/10",
      borderColor: "border-blue-200 dark:border-blue-500/30",
      features: ["Fair pricing", "Safe trips", "24/7 support"]
    },
    {
      id: "driver",
      title: "Driver",
      description: "Earn money driving with JoltCab",
      icon: Car,
      color: "from-green-500 to-green-600",
      bgColor: "bg-green-50 dark:bg-green-500/10",
      borderColor: "border-green-200 dark:border-green-500/30",
      features: ["Higher earnings", "Flexible hours", "Instant payouts"]
    },
    {
      id: "corporate",
      title: "Corporate",
      description: "Manage company transportation",
      icon: Briefcase,
      color: "from-purple-500 to-purple-600",
      bgColor: "bg-purple-50 dark:bg-purple-500/10",
      borderColor: "border-purple-200 dark:border-purple-500/30",
      features: ["Centralized billing", "Trip reports", "Priority support"]
    },
    {
      id: "hotel",
      title: "Hotel",
      description: "Provide rides for your guests",
      icon: Hotel,
      color: "from-orange-500 to-orange-600",
      bgColor: "bg-orange-50 dark:bg-orange-500/10",
      borderColor: "border-orange-200 dark:border-orange-500/30",
      features: ["Guest satisfaction", "Commission program", "Premium service"]
    },
    {
      id: "dispatcher",
      title: "Dispatcher",
      description: "Dispatch and coordinate rides",
      icon: Radio,
      color: "from-red-500 to-red-600",
      bgColor: "bg-red-50 dark:bg-red-500/10",
      borderColor: "border-red-200 dark:border-red-500/30",
      features: ["Real-time tracking", "Fleet management", "Revenue reports"]
    },
    {
      id: "partner",
      title: "Partner (Fleet Owner)",
      description: "Manage multiple drivers and vehicles",
      icon: Handshake,
      color: "from-indigo-500 to-indigo-600",
      bgColor: "bg-indigo-50 dark:bg-indigo-500/10",
      borderColor: "border-indigo-200 dark:border-indigo-500/30",
      features: ["Multi-driver management", "Fleet analytics", "Commission control"]
    }
  ];

  if (!selectedRole) {
    return (
      <div className="min-h-screen bg-background py-12 px-4 relative">
        <div className="absolute top-6 right-6">
          <ThemeToggle />
        </div>

        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-12"
          >
            <div className="flex justify-center mb-6">
              <JoltCabLogo size="xl" variant="light" />
            </div>
            <h1 className="text-4xl font-bold text-foreground mb-4">
              Join JoltCab Today
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Choose how you want to use JoltCab
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {userTypes.map((type, index) => {
              const Icon = type.icon;
              return (
                <motion.div
                  key={type.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card 
                    className={`cursor-pointer transition-all duration-300 hover:shadow-2xl hover:-translate-y-2 border-2 ${type.borderColor} ${type.bgColor} bg-card`}
                    onClick={() => setSelectedRole(type.id)}
                  >
                    <CardContent className="p-6">
                      <div className={`w-16 h-16 bg-gradient-to-br ${type.color} rounded-2xl flex items-center justify-center mb-4 shadow-lg`}>
                        <Icon className="w-8 h-8 text-white" />
                      </div>
                      
                      <h3 className="text-2xl font-bold text-foreground mb-2">
                        {type.title}
                      </h3>
                      
                      <p className="text-muted-foreground mb-4">
                        {type.description}
                      </p>

                      <ul className="space-y-2 mb-4">
                        {type.features.map((feature, idx) => (
                          <li key={idx} className="flex items-center gap-2 text-sm text-muted-foreground">
                            <CheckCircle className="w-4 h-4 text-green-600 dark:text-green-400" />
                            {feature}
                          </li>
                        ))}
                      </ul>
                      
                      <Button 
                        className={`w-full bg-gradient-to-r ${type.color} text-white hover:opacity-90`}
                      >
                        Get Started
                        <ArrowRight className="w-4 h-4 ml-2" />
                      </Button>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>

          <div className="text-center">
            <p className="text-muted-foreground mb-4">
              Already have an account?{" "}
              <a 
                href={createPageUrl("UniversalLogin")} 
                className="text-brand hover:text-brand-dark font-semibold"
              >
                Sign In
              </a>
            </p>
          </div>
        </div>
      </div>
    );
  }

  const currentType = userTypes.find(t => t.id === selectedRole);
  const Icon = currentType.icon;

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 relative">
      <div className="absolute top-6 right-6">
        <ThemeToggle />
      </div>

      <div className="w-full max-w-md">
        <Button
          variant="ghost"
          className="mb-4"
          onClick={() => setSelectedRole(null)}
          disabled={loading}
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Options
        </Button>

        <Card className="shadow-2xl border-border">
          <CardHeader className="text-center pb-6">
            <div className={`mx-auto w-16 h-16 bg-gradient-to-br ${currentType.color} rounded-full flex items-center justify-center mb-4`}>
              <Icon className="w-8 h-8 text-white" />
            </div>
            <CardTitle className="text-3xl font-bold text-foreground">
              {currentType.title} Sign Up
            </CardTitle>
            <p className="text-muted-foreground mt-2">{currentType.description}</p>
          </CardHeader>

          <CardContent>
            {message.text && (
              <Alert className={`mb-6 ${
                message.type === 'success' 
                  ? 'bg-green-500/10 border-green-500/30 text-green-700 dark:text-green-400' 
                  : 'bg-destructive/10 border-destructive/30 text-destructive'
              }`}>
                <AlertDescription>{message.text}</AlertDescription>
              </Alert>
            )}

            {/* Google Sign Up */}
            <Button 
              onClick={handleGoogleSignUp}
              size="lg" 
              className="w-full bg-card hover:bg-muted text-foreground border-2 border-border font-semibold shadow-lg py-6 text-lg mb-4"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Redirecting...
                </>
              ) : (
                <>
                  <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                  Sign Up with Google
                </>
              )}
            </Button>

            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-border"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-card text-muted-foreground">Or continue with email</span>
              </div>
            </div>

            <form onSubmit={handleEmailSignUp} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="full_name">Full Name *</Label>
                <Input
                  id="full_name"
                  type="text"
                  value={formData.full_name}
                  onChange={(e) => setFormData({...formData, full_name: e.target.value})}
                  placeholder="John Doe"
                  required
                  disabled={loading}
                  className="text-lg py-6"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email *</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  placeholder="your@email.com"
                  required
                  disabled={loading}
                  className="text-lg py-6"
                  autoComplete="username"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number *</Label>
                <Input
                  id="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  placeholder="+1234567890"
                  required
                  disabled={loading}
                  className="text-lg py-6"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password *</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={formData.password}
                    onChange={(e) => setFormData({...formData, password: e.target.value})}
                    placeholder="Minimum 6 characters"
                    required
                    disabled={loading}
                    className="text-lg py-6 pr-11"
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    disabled={loading}
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm Password *</Label>
                <div className="relative">
                  <Input
                    id="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    value={formData.confirmPassword}
                    onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
                    placeholder="Re-enter password"
                    required
                    disabled={loading}
                    className="text-lg py-6 pr-11"
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    disabled={loading}
                  >
                    {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <Button 
                type="submit" 
                size="lg" 
                className={`w-full bg-gradient-to-r ${currentType.color} text-white font-semibold shadow-lg py-6 text-lg`}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Creating Account...
                  </>
                ) : (
                  <>
                    Create {currentType.title} Account
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </>
                )}
              </Button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-muted-foreground">
                Already have an account?{" "}
                <a 
                  href={createPageUrl("UniversalLogin")} 
                  className="text-brand hover:text-brand-dark font-semibold"
                >
                  Sign In
                </a>
              </p>
            </div>

            <div className="mt-6 pt-6 border-t border-border">
              <p className="text-xs text-muted-foreground text-center">
                By creating an account, you agree to JoltCab's{" "}
                <a href="#" className="text-brand hover:underline">Terms of Service</a>
                {" "}and{" "}
                <a href="#" className="text-brand hover:underline">Privacy Policy</a>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}