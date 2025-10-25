import React from "react";
import { Button } from "@/components/ui/button";
import { LogOut, Home } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { createPageUrl } from "@/utils";

export default function DashboardHeader({ title, user }) {
  const handleLogout = async () => {
    try {
      await base44.auth.logout();
      window.location.href = createPageUrl("Home");
    } catch (error) {
      console.error("Error logging out:", error);
      window.location.href = createPageUrl("Home");
    }
  };

  const handleHome = () => {
    window.location.href = createPageUrl("Home");
  };

  return (
    <div className="bg-white shadow-sm border-b border-gray-200 px-6 py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-4">
          <img
            src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68f7eae9d9887c2ac98e6d49/870b77da8_LogoAppjolt26.png"
            alt="JoltCab"
            className="h-10 w-10 rounded-lg cursor-pointer"
            onClick={handleHome}
          />
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
            {user && (
              <p className="text-sm text-gray-600">
                Welcome, {user.full_name || user.email}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            onClick={handleHome}
            className="text-gray-600 hover:text-gray-900"
          >
            <Home className="w-4 h-4 mr-2" />
            Home
          </Button>
          <Button
            variant="outline"
            onClick={handleLogout}
            className="text-red-600 border-red-600 hover:bg-red-50"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>
      </div>
    </div>
  );
}