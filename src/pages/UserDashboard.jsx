import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { createPageUrl } from "@/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import DashboardHeader from "../components/shared/DashboardHeader";
import AIChat from "../components/AIChat";
import RideBookingDialog from "../components/booking/RideBookingDialog";
import {
  MapPin, Clock, DollarSign, TrendingUp, 
  Calendar, User, CreditCard, Bell, LogOut
} from "lucide-react";

export default function UserDashboard() {
  const [user, setUser] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showBookingDialog, setShowBookingDialog] = useState(false);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);
    } catch (error) {
      console.error("Error loading user:", error);
      window.location.href = createPageUrl("UniversalLogin");
    }
  };

  const handleLogout = () => {
    console.log("🚪 LOGOUT CLICKED - Starting logout process");
    
    // Limpiar cualquier token o sesión
    try {
      localStorage.clear();
      sessionStorage.clear();
      console.log("✅ Storage cleared");
    } catch (e) {
      console.log("⚠️ Could not clear storage:", e);
    }
    
    // Intentar logout de Base44
    base44.auth.logout()
      .then(() => {
        console.log("✅ Base44 logout successful");
      })
      .catch((error) => {
        console.log("⚠️ Base44 logout error (continuing anyway):", error);
      })
      .finally(() => {
        console.log("🏠 Redirecting to Home...");
        // Forzar redirección
        window.location.href = "/";
      });
  };

  const stats = [
    { icon: MapPin, label: "Total Rides", value: "48", change: "+12%", color: "bg-blue-500" },
    { icon: Clock, label: "Hours Saved", value: "124", change: "+8%", color: "bg-green-500" },
    { icon: DollarSign, label: "Total Spent", value: "$1,240", change: "+15%", color: "bg-purple-500" },
    { icon: TrendingUp, label: "This Month", value: "12", change: "+3", color: "bg-orange-500" }
  ];

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#15B46A] mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ========================================= */}
      {/* HEADER CON BOTÓN DE SIGN OUT INTEGRADO */}
      {/* ========================================= */}
      <DashboardHeader 
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        title="Passenger Dashboard"
        user={user}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* ========================================= */}
        {/* 🚨 BOTÓN DE LOGOUT #1 - ARRIBA - MEGA VISIBLE 🚨 */}
        {/* ========================================= */}
        <div 
          className="mb-8 bg-gradient-to-r from-red-100 via-red-50 to-red-100 border-4 border-red-500 rounded-2xl p-8 shadow-2xl"
          style={{ animation: "pulse 2s infinite" }}
        >
          <div className="flex flex-col sm:flex-row gap-6 justify-between items-center">
            <div className="text-center sm:text-left">
              <p className="text-2xl font-black text-gray-900 mb-2">
                👋 Welcome, {user.full_name || user.email}!
              </p>
              <p className="text-base text-gray-700 font-semibold capitalize">
                🟢 {user.role} Account • Currently Logged In
              </p>
            </div>
            
            <button
              onClick={handleLogout}
              className="px-10 py-5 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-black text-xl rounded-xl shadow-2xl hover:shadow-3xl transition-all transform hover:scale-110 flex items-center gap-4 border-2 border-red-900"
              style={{ minWidth: "200px" }}
            >
              <LogOut className="w-8 h-8" />
              <span>SIGN OUT</span>
            </button>
          </div>
        </div>

        {/* Welcome Section */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            Ready for your next ride? 🚕
          </h2>
          <p className="text-gray-600">Let's get you moving</p>
        </div>

        {/* Quick Action - Book Ride */}
        <Card className="mb-8 bg-gradient-to-r from-[#15B46A] to-[#0F9456] text-white shadow-xl">
          <CardContent className="p-8">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <div>
                <h3 className="text-2xl font-bold mb-2">Need a ride?</h3>
                <p className="text-white/90">Book your next trip in seconds</p>
              </div>
              <Button 
                size="lg" 
                className="bg-white text-[#15B46A] hover:bg-gray-100 font-semibold shadow-lg"
                onClick={() => setShowBookingDialog(true)}
              >
                <MapPin className="w-5 h-5 mr-2" />
                Book Now
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <Card key={index} className="hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className={`${stat.color} p-3 rounded-xl`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    {stat.change && (
                      <span className="text-sm font-semibold text-green-600">
                        {stat.change}
                      </span>
                    )}
                  </div>
                  <p className="text-2xl font-bold text-gray-900 mb-1">{stat.value}</p>
                  <p className="text-sm text-gray-600">{stat.label}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Quick Links Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <Card className="hover:shadow-lg transition-all cursor-pointer" onClick={() => window.location.href = createPageUrl("RideHistory")}>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="bg-blue-100 p-4 rounded-xl">
                  <Calendar className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Ride History</h3>
                  <p className="text-sm text-gray-600">View past trips</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-all cursor-pointer" onClick={() => window.location.href = createPageUrl("Profile")}>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="bg-purple-100 p-4 rounded-xl">
                  <User className="w-6 h-6 text-purple-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Profile</h3>
                  <p className="text-sm text-gray-600">Manage account</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-all cursor-pointer" onClick={() => window.location.href = createPageUrl("PaymentMethods")}>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="bg-green-100 p-4 rounded-xl">
                  <CreditCard className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Payments</h3>
                  <p className="text-sm text-gray-600">Payment methods</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-all cursor-pointer" onClick={() => window.location.href = createPageUrl("Wallet")}>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="bg-orange-100 p-4 rounded-xl">
                  <DollarSign className="w-6 h-6 text-orange-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Wallet</h3>
                  <p className="text-sm text-gray-600">Manage balance</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-all cursor-pointer" onClick={() => window.location.href = createPageUrl("Support")}>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="bg-red-100 p-4 rounded-xl">
                  <Bell className="w-6 h-6 text-red-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Support</h3>
                  <p className="text-sm text-gray-600">Get help</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-all cursor-pointer" onClick={() => window.location.href = createPageUrl("NotificationSettings")}>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="bg-indigo-100 p-4 rounded-xl">
                  <Bell className="w-6 h-6 text-indigo-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Notifications</h3>
                  <p className="text-sm text-gray-600">Preferences</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* ========================================= */}
        {/* 🚨 BOTÓN DE LOGOUT #2 - ABAJO - EXTRA GRANDE 🚨 */}
        {/* ========================================= */}
        <div className="mt-12 mb-8 flex justify-center">
          <button
            onClick={handleLogout}
            className="px-16 py-6 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-black text-2xl rounded-2xl shadow-2xl hover:shadow-3xl transition-all transform hover:scale-110 flex items-center gap-4 border-4 border-red-900"
          >
            <LogOut className="w-8 h-8" />
            <span>SIGN OUT FROM ACCOUNT</span>
            <LogOut className="w-8 h-8" />
          </button>
        </div>

      </div>

      <AIChat role="user" />
      
      {showBookingDialog && (
        <RideBookingDialog 
          open={showBookingDialog}
          onClose={() => setShowBookingDialog(false)}
          userEmail={user.email}
        />
      )}
    </div>
  );
}