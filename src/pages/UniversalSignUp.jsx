import React, { useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { createPageUrl } from "@/utils";
import { Loader2 } from "lucide-react";

export default function UniversalSignUp() {
  useEffect(() => {
    // Simplemente redirigir al signup de Base44
    base44.auth.redirectToLogin(createPageUrl("UserDashboard"));
  }, []);

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="text-center">
        <Loader2 className="w-12 h-12 text-brand animate-spin mx-auto mb-4" />
        <p className="text-muted-foreground">Redirecting to sign up...</p>
      </div>
    </div>
  );
}