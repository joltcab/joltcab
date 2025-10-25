import React from "react";
import { Button } from "@/components/ui/button";
import { LogOut } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { createPageUrl } from "@/utils";

export default function LogoutButton({ className = "", variant = "outline" }) {
  const handleLogout = async () => {
    try {
      await base44.auth.logout();
      window.location.href = createPageUrl("Home");
    } catch (error) {
      console.error("Error logging out:", error);
      // Force redirect anyway
      window.location.href = createPageUrl("Home");
    }
  };

  return (
    <Button
      variant={variant}
      className={`flex items-center gap-2 ${className}`}
      onClick={handleLogout}
    >
      <LogOut className="w-4 h-4" />
      Logout
    </Button>
  );
}