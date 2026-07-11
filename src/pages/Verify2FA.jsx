import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield, Loader2, Mail, MessageSquare, RefreshCcw } from "lucide-react";
import { motion } from "framer-motion";
import { createPageUrl } from "@/utils";

export default function Verify2FA() {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [email, setEmail] = useState("");
  const [method, setMethod] = useState("email");
  const [resendCooldown, setResendCooldown] = useState(0);

  useEffect(() => {
    // Get email from URL params or session
    const urlParams = new URLSearchParams(window.location.search);
    const emailParam = urlParams.get('email');
    
    if (emailParam) {
      setEmail(emailParam);
      localStorage.setItem('pending_2fa_email', emailParam);
    } else {
      const storedEmail = localStorage.getItem('pending_2fa_email');
      if (storedEmail) {
        setEmail(storedEmail);
      } else {
        window.location.href = createPageUrl('PassengerAuth');
      }
    }
  }, []);

  useEffect(() => {
    if (resendCooldown > 0) {
      const timer = setTimeout(() => setResendCooldown(resendCooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendCooldown]);

  const handleVerify = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const { data } = await base44.functions.invoke('verify2FACode', {
        email,
        code
      });

      if (data.success) {
        // Clear pending email
        localStorage.removeItem('pending_2fa_email');
        
        // Redirect based on role
        const dashboards = {
          user: "UserDashboard",
          driver: "DriverDashboard",
          corporate: "CorporateDashboard",
          hotel: "HotelDashboard",
          dispatcher: "DispatcherDashboard",
          admin: "AdminPanel"
        };
        
        const dashboard = dashboards[data.user.role] || "UserDashboard";
        window.location.href = createPageUrl(dashboard);
      } else {
        setError(data.error || 'Verification failed');
      }
    } catch (err) {
      setError(err.message || 'Verification failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (resendCooldown > 0) return;
    
    setLoading(true);
    setError("");

    try {
      const { data } = await base44.functions.invoke('generate2FACode', {
        email,
        method
      });

      if (data.success) {
        setResendCooldown(60); // 60 seconds cooldown
        alert(`New code sent via ${data.method}!`);
      }
    } catch (err) {
      setError('Failed to resend code. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand to-brand-dark flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <Card className="shadow-2xl">
          <CardHeader className="text-center pb-6">
            <div className="w-16 h-16 bg-brand/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Shield className="w-8 h-8 text-brand" />
            </div>
            <CardTitle className="text-2xl font-bold">Verify Your Identity</CardTitle>
            <p className="text-muted-foreground mt-2">
              We've sent a verification code to<br />
              <span className="font-semibold text-foreground">{email}</span>
            </p>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Method Selector */}
            <div className="flex gap-2">
              <Button
                type="button"
                variant={method === 'email' ? 'default' : 'outline'}
                className={`flex-1 ${method === 'email' ? 'bg-brand' : ''}`}
                onClick={() => setMethod('email')}
              >
                <Mail className="w-4 h-4 mr-2" />
                Email
              </Button>
              <Button
                type="button"
                variant={method === 'sms' ? 'default' : 'outline'}
                className={`flex-1 ${method === 'sms' ? 'bg-brand' : ''}`}
                onClick={() => setMethod('sms')}
              >
                <MessageSquare className="w-4 h-4 mr-2" />
                SMS
              </Button>
            </div>

            <form onSubmit={handleVerify} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">
                  Enter 6-Digit Code
                </label>
                <Input
                  type="text"
                  placeholder="000000"
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  maxLength={6}
                  className="text-center text-2xl tracking-widest font-bold"
                  required
                />
              </div>

              {error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
                </div>
              )}

              <Button
                type="submit"
                className="w-full bg-brand hover:bg-brand-dark"
                disabled={loading || code.length !== 6}
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Verifying...
                  </>
                ) : (
                  'Verify Code'
                )}
              </Button>
            </form>

            <div className="text-center space-y-3">
              <p className="text-sm text-muted-foreground">
                Didn't receive the code?
              </p>
              <Button
                variant="ghost"
                onClick={handleResend}
                disabled={resendCooldown > 0 || loading}
                className="text-brand hover:text-[#0F9456]"
              >
                <RefreshCcw className="w-4 h-4 mr-2" />
                {resendCooldown > 0 
                  ? `Resend in ${resendCooldown}s` 
                  : 'Resend Code'
                }
              </Button>
            </div>

            <div className="pt-4 border-t text-center">
              <Button
                variant="ghost"
                onClick={() => {
                  localStorage.removeItem('pending_2fa_email');
                  window.location.href = createPageUrl('PassengerAuth');
                }}
                className="text-muted-foreground"
              >
                Back to Login
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="mt-6 text-center text-white/80 text-sm">
          <p>🔒 Secure verification protects your account</p>
          <p className="mt-2">Code expires in 10 minutes</p>
        </div>
      </motion.div>
    </div>
  );
}