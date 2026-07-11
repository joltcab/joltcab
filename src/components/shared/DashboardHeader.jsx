import React from "react";
import { Menu, X, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { base44 } from "@/api/base44Client";
import NotificationCenter from "../notifications/NotificationCenter";
import ThemeToggle from "@/components/theme/ThemeToggle";

export default function DashboardHeader({ 
  sidebarOpen, 
  setSidebarOpen, 
  title, 
  user 
}) {
  const handleLogout = () => {
    console.log("🚪 HEADER LOGOUT CLICKED");
    
    try {
      localStorage.clear();
      sessionStorage.clear();
    } catch (e) {
      console.log("⚠️ Storage clear error:", e);
    }
    
    base44.auth.logout()
      .then(() => console.log("✅ Base44 logout done"))
      .catch((e) => console.log("⚠️ Base44 logout error:", e))
      .finally(() => {
        console.log("🏠 Forcing redirect to home");
        window.location.href = "/";
      });
  };

  return (
    <header className="bg-card border-b border-border sticky top-0 z-40 relative">
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-brand to-transparent opacity-50" />
      <div className="flex items-center justify-between px-4 sm:px-6 lg:px-8 h-16">
        {/* Left side: Menu button + Title */}
        <div className="flex items-center gap-4">
          {setSidebarOpen && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="text-muted-foreground hover:bg-muted"
            >
              {sidebarOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </Button>
          )}
          
          {title && (
            <h1 className="text-xl font-extrabold text-foreground hidden sm:block tracking-tight">
              {title}
            </h1>
          )}
        </div>

        {/* Right side: Theme + Notifications + User info + Sign Out */}
        <div className="flex items-center gap-3">
          <ThemeToggle />

          {/* Notification Bell */}
          <NotificationCenter />

          {/* User info */}
          {user && (
            <div className="hidden md:flex items-center gap-3 px-3 py-2 bg-muted rounded-lg">
              <div className="text-right">
                <p className="text-sm font-semibold text-foreground">
                  {user.full_name || user.email}
                </p>
                <p className="text-xs text-muted-foreground capitalize">
                  {user.role}
                </p>
              </div>
            </div>
          )}

          {/* Sign Out Button */}
          <Button
            onClick={handleLogout}
            variant="outline"
            size="sm"
            className="border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground"
          >
            <LogOut className="w-4 h-4 mr-2" />
            <span className="hidden sm:inline">Sign Out</span>
          </Button>
        </div>
      </div>
    </header>
  );
}