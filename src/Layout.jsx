import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { base44 } from "@/api/base44Client";
import {
  LayoutDashboard,
  Car,
  Briefcase,
  Hotel,
  Radio,
  LogOut,
  User,
  Wallet,
  HelpCircle,
  Bell,
  Menu,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Layout({ children, currentPageName }) {
  const [user, setUser] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);
    } catch (error) {
      console.log("Not authenticated");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    base44.auth.logout();
  };

  // Public pages (no layout needed)
  const publicPages = ["Home", "Test", "DriverRegister", "CorporateRegister", "HotelRegister", "DispatcherRegister"];
  
  // Admin pages (no layout needed - they have their own)
  const adminPages = ["AdminPanel", "AdminDashboard"];
  
  if (publicPages.includes(currentPageName) || adminPages.includes(currentPageName)) {
    return <>{children}</>;
  }

  // If still loading, show nothing to avoid errors
  if (loading) {
    return <>{children}</>;
  }

  // Dashboard navigation based on role
  const getDashboardNav = () => {
    if (!user) return [];

    const commonLinks = [
      { icon: User, label: "Profile", page: "Profile" },
      { icon: Wallet, label: "Wallet", page: "Wallet" },
      { icon: HelpCircle, label: "Support", page: "Support" },
    ];

    const roleLinks = {
      user: [
        { icon: LayoutDashboard, label: "Dashboard", page: "UserDashboard" },
        ...commonLinks,
      ],
      driver: [
        { icon: Car, label: "Dashboard", page: "DriverDashboard" },
        ...commonLinks,
      ],
      corporate: [
        { icon: Briefcase, label: "Dashboard", page: "CorporateDashboard" },
        ...commonLinks,
      ],
      hotel: [
        { icon: Hotel, label: "Dashboard", page: "HotelDashboard" },
        ...commonLinks,
      ],
      dispatcher: [
        { icon: Radio, label: "Dashboard", page: "DispatcherDashboard" },
        ...commonLinks,
      ],
    };

    return roleLinks[user.role] || [];
  };

  const navLinks = getDashboardNav();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Navigation */}
      <header className="bg-white shadow-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden"
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              >
                {isSidebarOpen ? <X /> : <Menu />}
              </Button>

              <Link to={createPageUrl("Home")} className="flex items-center gap-3">
                <img
                  src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68f7eae9d9887c2ac98e6d49/870b77da8_LogoAppjolt26.png"
                  alt="JoltCab"
                  className="h-10 w-10 rounded-xl"
                />
                <span className="text-xl font-bold text-gray-900 hidden sm:block">JoltCab</span>
              </Link>
            </div>

            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" className="relative">
                <Bell className="w-5 h-5" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
              </Button>

              <div className="flex items-center gap-3 pl-4 border-l">
                <div className="w-10 h-10 bg-[#15B46A] rounded-full flex items-center justify-center">
                  <span className="text-white font-semibold text-sm">
                    {user?.full_name?.charAt(0) || "U"}
                  </span>
                </div>
                <div className="hidden sm:block">
                  <p className="text-sm font-semibold text-gray-900">{user?.full_name || "User"}</p>
                  <p className="text-xs text-gray-500 capitalize">{user?.role || "user"}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex gap-8">
          {/* Sidebar Navigation */}
          <aside className={`
            fixed lg:sticky top-16 left-0 h-[calc(100vh-4rem)] w-64 bg-white rounded-2xl shadow-lg p-6 z-30
            transition-transform duration-300 lg:translate-x-0
            ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
          `}>
            <nav className="space-y-2">
              {navLinks.map((link) => {
                const Icon = link.icon;
                const isActive = currentPageName === link.page;
                return (
                  <Link
                    key={link.page}
                    to={createPageUrl(link.page)}
                    className={`
                      flex items-center gap-3 px-4 py-3 rounded-xl transition-all
                      ${isActive 
                        ? 'bg-[#15B46A] text-white shadow-lg shadow-green-500/30' 
                        : 'text-gray-700 hover:bg-gray-100'
                      }
                    `}
                    onClick={() => setIsSidebarOpen(false)}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="font-medium">{link.label}</span>
                  </Link>
                );
              })}

              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-600 hover:bg-red-50 transition-all mt-8"
              >
                <LogOut className="w-5 h-5" />
                <span className="font-medium">Logout</span>
              </button>
            </nav>
          </aside>

          {/* Main Content */}
          <main className="flex-1 min-w-0">
            {children}
          </main>
        </div>
      </div>

      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-20 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}
    </div>
  );
}