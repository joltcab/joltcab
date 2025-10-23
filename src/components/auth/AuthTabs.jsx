import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { base44 } from "@/api/base44Client";
import { useMutation } from "@tanstack/react-query";
import { Mail, Lock, Loader2 } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import SocialLogin from "./SocialLogin";

export default function AuthTabs({ role, roleLabel, roleIcon: RoleIcon, signUpForm: SignUpForm }) {
  const [activeTab, setActiveTab] = useState("login");
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const { toast } = useToast();

  const loginMutation = useMutation({
    mutationFn: async () => {
      const user = await base44.auth.me();
      return user;
    },
    onSuccess: (user) => {
      const dashboards = {
        user: "UserDashboard",
        driver: "DriverDashboard",
        corporate: "CorporateDashboard",
        hotel: "HotelDashboard",
        dispatcher: "DispatcherDashboard",
      };
      
      if (user.role === role || role === "user") {
        window.location.href = `/pages/${dashboards[user.role]}`;
      } else {
        toast({
          title: "Wrong account type",
          description: `Please login with a ${roleLabel} account`,
          variant: "destructive",
        });
      }
    },
    onError: () => {
      toast({
        title: "Login failed",
        description: "Please check your credentials and try again",
        variant: "destructive",
      });
    },
  });

  const handleLogin = (e) => {
    e.preventDefault();
    
    if (!loginEmail || !loginPassword) {
      toast({
        title: "Missing fields",
        description: "Please enter email and password",
        variant: "destructive",
      });
      return;
    }

    base44.auth.redirectToLogin(window.location.pathname);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Tabs Header */}
        <div className="flex gap-4 mb-8">
          <button
            onClick={() => setActiveTab("login")}
            className={`flex-1 py-4 px-6 rounded-t-2xl font-semibold text-lg transition-all ${
              activeTab === "login"
                ? "bg-white text-[#15B46A] shadow-lg"
                : "bg-white/50 text-gray-600 hover:bg-white/80"
            }`}
          >
            Login
          </button>
          <button
            onClick={() => setActiveTab("signup")}
            className={`flex-1 py-4 px-6 rounded-t-2xl font-semibold text-lg transition-all ${
              activeTab === "signup"
                ? "bg-white text-[#15B46A] shadow-lg"
                : "bg-white/50 text-gray-600 hover:bg-white/80"
            }`}
          >
            Sign Up
          </button>
        </div>

        {/* Tab Content */}
        <Card className="shadow-2xl border-0">
          {activeTab === "login" ? (
            <>
              <CardHeader className="text-center space-y-2">
                <div className="w-20 h-20 bg-[#15B46A]/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <RoleIcon className="w-10 h-10 text-[#15B46A]" />
                </div>
                <CardTitle className="text-3xl font-bold">
                  Login as {roleLabel}
                </CardTitle>
                <CardDescription className="text-base">
                  Enter your credentials to access your dashboard
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Social Login Buttons */}
                <SocialLogin role={role} />

                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-300"></div>
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-4 bg-white text-gray-500">Or continue with email</span>
                  </div>
                </div>

                <form onSubmit={handleLogin} className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                      <Input
                        id="email"
                        type="email"
                        placeholder="your@email.com"
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        className="pl-10 h-12 text-base"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="password">Password</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                      <Input
                        id="password"
                        type="password"
                        placeholder="••••••••"
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        className="pl-10 h-12 text-base"
                        required
                      />
                    </div>
                  </div>

                  <Button
                    type="submit"
                    size="lg"
                    className="w-full h-12 bg-[#15B46A] hover:bg-[#0F9456] text-white text-base rounded-xl"
                    disabled={loginMutation.isPending}
                  >
                    {loginMutation.isPending ? (
                      <>
                        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                        Logging in...
                      </>
                    ) : (
                      "Login"
                    )}
                  </Button>
                </form>

                <div className="text-center">
                  <button
                    onClick={() => setActiveTab("signup")}
                    className="text-[#15B46A] hover:text-[#0F9456] font-semibold"
                  >
                    Don't have an account? Sign Up
                  </button>
                </div>

                <div className="text-center text-sm text-gray-500">
                  <a href="#" className="hover:text-[#15B46A]">
                    Forgot password?
                  </a>
                </div>
              </CardContent>
            </>
          ) : (
            <>
              <CardHeader className="text-center space-y-2">
                <div className="w-20 h-20 bg-[#15B46A]/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <RoleIcon className="w-10 h-10 text-[#15B46A]" />
                </div>
                <CardTitle className="text-3xl font-bold">
                  Sign Up as {roleLabel}
                </CardTitle>
                <CardDescription className="text-base">
                  Create your account and start using JoltCab
                </CardDescription>
              </CardHeader>
              <CardContent>
                {/* Social Login Buttons */}
                <SocialLogin role={role} />

                <div className="relative my-6">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-300"></div>
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-4 bg-white text-gray-500">Or register with email</span>
                  </div>
                </div>

                {/* Render the signup form passed as prop */}
                <SignUpForm onSuccess={() => setActiveTab("login")} />
                
                <div className="text-center mt-6">
                  <button
                    onClick={() => setActiveTab("login")}
                    className="text-[#15B46A] hover:text-[#0F9456] font-semibold"
                  >
                    Already have an account? Login
                  </button>
                </div>
              </CardContent>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}