import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import VerificationSteps from "../components/auth/VerificationSteps";
import { Loader2 } from "lucide-react";

export default function CompleteVerification() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);
    } catch (error) {
      console.error("Error loading user");
      window.location.href = "/";
    }
  };

  const { data: verification } = useQuery({
    queryKey: ["verification", user?.email],
    queryFn: () => base44.entities.VerificationData.filter({ user_email: user?.email }),
    enabled: !!user,
  });

  const handleVerificationComplete = () => {
    // Redirect based on role
    const dashboards = {
      user: "UserDashboard",
      driver: "DriverDashboard",
      corporate: "CorporateDashboard",
      hotel: "HotelDashboard",
      dispatcher: "DispatcherDashboard",
    };

    window.location.href = `/pages/${dashboards[user.role]}`;
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-[#15B46A] animate-spin" />
      </div>
    );
  }

  // Check if already verified
  if (verification?.[0]?.verification_status === "verified") {
    handleVerificationComplete();
    return null;
  }

  return (
    <VerificationSteps
      user={user}
      role={user.role}
      onComplete={handleVerificationComplete}
    />
  );
}