import React from "react";
import { Menu, X, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { base44 } from "@/api/base44Client";
import NotificationCenter from "../notifications/NotificationCenter";

export default function DashboardHeader({ 
  sidebarOpen, 
  setSidebarOpen, 
  title, 
  user 
}) {
  const handleLogout = () => {
    console.log("🚪 HEADER LOGOUT CLICKED");
    
    // Limpiar storage
    try {
      localStorage.clear();
      sessionStorage.clear();
    } catch (e) {
      console.log("⚠️ Storage clear error:", e);
    }
    
    // Intentar logout de Base44
    base44.auth.logout()
      .then(() => console.log("✅ Base44 logout done"))
      .catch((e) => console.log("⚠️ Base44 logout error:", e))
      .finally(() => {
        console.log("🏠 Forcing redirect to home");
        window.location.href = "/";
      });
  };

  return (
    <header className="bg-white dark:bg-gray-800 shadow-md border-b border-gray-200 dark:border-gray-700 sticky top-0 z-40">
      <div className="flex items-center justify-between px-4 sm:px-6 lg:px-8 h-16">
        {/* Left side: Menu button + Title */}
        <div className="flex items-center gap-4">
          {setSidebarOpen && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              {sidebarOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </Button>
          )}
          
          {title && (
            <h1 className="text-xl font-bold text-gray-900 dark:text-white hidden sm:block">
              {title}
            </h1>
          )}
        </div>

        {/* Right side: Notifications + User info + SIGN OUT */}
        <div className="flex items-center gap-3">
          {/* Notification Bell */}
          <NotificationCenter />

          {/* User info */}
          {user && (
            <div className="hidden md:flex items-center gap-3 px-4 py-2 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <div className="text-right">
                <p className="text-sm font-semibold text-gray-900 dark:text-white">
                  {user.full_name || user.email}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 capitalize">
                  {user.role}
                </p>
              </div>
            </div>
          )}

          {/* SIGN OUT Button - PROMINENTE */}
          <button
            onClick={handleLogout}
            className="bg-red-600 hover:bg-red-700 text-white font-semibold px-4 py-2 rounded-lg shadow-lg flex items-center gap-2 transition-all hover:scale-105"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Sign Out</span>
            <span className="sm:hidden">Out</span>
          </button>
        </div>
      </div>
    </header>
  );
}