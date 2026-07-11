import React from "react";
import { Link, useLocation } from "react-router-dom";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { base44 } from "@/api/base44Client";
import { Users, Send, CalendarClock, UserCircle, DollarSign, LogOut, X, ListChecks } from "lucide-react";

const NAV_ITEMS = [
  { label: "Profile", path: "/Profile", icon: UserCircle },
  { label: "Create Trip", path: "/CorporateDashboard", icon: Send },
  { label: "Requests", path: "/CorporateTrips", icon: ListChecks },
  { label: "Future Requests", path: "/CorporateFutureRequests", icon: CalendarClock },
  { label: "Users", path: "/CorporateUsers", icon: Users },
  { label: "Payments", path: "/CorporatePayments", icon: DollarSign },
];

export default function CorporateSidebar({ user, sidebarOpen, setSidebarOpen }) {
  const location = useLocation();

  const handleLogout = () => {
    try { localStorage.clear(); sessionStorage.clear(); } catch (e) {}
    base44.auth.logout().finally(() => { window.location.href = "/"; });
  };

  const isActive = (path) => location.pathname === path;

  return (
    <>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/50 z-30 md:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      <aside className={`
        fixed md:relative inset-y-0 left-0 z-40 w-64 bg-card border-r border-border flex flex-col
        transform transition-transform duration-200
        ${sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
      `}>
        {/* Profile header */}
        <div className="p-4 border-b border-border flex items-center gap-3">
          <Avatar className="w-10 h-10">
            <AvatarImage src={user?.profile_image} />
            <AvatarFallback className="bg-brand/20 text-brand font-bold">
              {user?.full_name?.[0]?.toUpperCase() || "C"}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-foreground truncate">{user?.full_name || "Corporate"}</p>
            <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="md:hidden text-muted-foreground">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-2">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.label}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-4 py-2.5 text-sm font-medium transition-colors ${
                  isActive(item.path)
                    ? "bg-brand/10 text-brand border-r-2 border-brand"
                    : "text-muted-foreground hover:text-foreground hover:bg-accent/5"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Sign Out */}
        <div className="p-3 border-t border-border">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-4 py-2.5 text-sm font-medium text-destructive hover:bg-destructive/10 rounded-lg transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
}