import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQueryClient } from "@tanstack/react-query";
import { createPageUrl } from "@/utils";
import DashboardHeader from "@/components/shared/DashboardHeader";
import ActiveRideTracker from "@/components/driver/ActiveRideTracker";
import AddressVerification from "@/components/driver/AddressVerification";
import ProofOfAddressUpload from "@/components/driver/ProofOfAddressUpload";
import RideRequestAlert from "@/components/driver/RideRequestAlert";
import OnlineToggle from "@/components/tracking/OnlineToggle";
import AIChat from "@/components/AIChat";
import StatCard from "@/components/shared/StatCard";
import QuickLinkCard from "@/components/shared/QuickLinkCard";
import { Car, DollarSign, TrendingUp, Clock, AlertTriangle, LifeBuoy } from "lucide-react";

export default function DriverDashboard() {
  const [user, setUser] = useState(null);
  const [driverProfile, setDriverProfile] = useState(null);
  const [stats, setStats] = useState([
    { icon: DollarSign, label: "Today's Earnings", value: "$0" },
    { icon: Car, label: "Completed Trips", value: "0" },
    { icon: Clock, label: "Hours Online", value: "0" },
    { icon: TrendingUp, label: "Rating", value: "—" }
  ]);
  const queryClient = useQueryClient();

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);
      const profiles = await base44.entities.DriverProfile.filter({ user_email: userData.email });
      if (profiles && profiles.length > 0) {
        const profile = profiles[0];
        setDriverProfile(profile);
        loadStats(userData.email, profile);
      }
    } catch (error) {
      window.location.href = createPageUrl("UniversalLogin");
    }
  };

  const loadStats = async (email, profile) => {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const rides = await base44.entities.Ride.filter({ driver_email: email });
      const completedRides = (rides || []).filter(r => r.status === 'completed');
      const todayRides = completedRides.filter(r => new Date(r.created_date) >= today);

      const todayEarnings = todayRides.reduce((sum, r) => sum + (r.agreed_price || 0), 0);
      const totalTrips = completedRides.length;

      // Estimate hours online from last_location_update
      let hoursOnline = 0;
      if (profile.last_location_update) {
        const lastUpdate = new Date(profile.last_location_update);
        const today_update = lastUpdate >= today;
        if (today_update) {
          hoursOnline = Math.max(0, (Date.now() - today.getTime()) / (1000 * 60 * 60));
          hoursOnline = Math.round(hoursOnline * 10) / 10;
        }
      }

      setStats([
        { icon: DollarSign, label: "Today's Earnings", value: `$${todayEarnings.toFixed(2)}` },
        { icon: Car, label: "Completed Trips", value: String(totalTrips) },
        { icon: Clock, label: "Hours Online", value: String(hoursOnline) },
        { icon: TrendingUp, label: "Rating", value: String(profile.rating || 5) }
      ]);
    } catch (err) {
      console.error('Error loading stats:', err);
    }
  };

  const toggleOnline = async (isOnline) => {
    setDriverProfile({ ...driverProfile, is_online: isOnline });
    queryClient.invalidateQueries(['driverProfile']);
  };

  // Detectar cambio de dispositivo al cargar la página
  useEffect(() => {
    if (!driverProfile || !driverProfile.is_online) return;

    const fingerprint = btoa(
      navigator.userAgent +
        navigator.language +
        screen.width + "x" + screen.height +
        new Date().getTimezoneOffset() +
        Intl.DateTimeFormat().resolvedOptions().timeZone
    );

    if (driverProfile.device_fingerprint && driverProfile.device_fingerprint !== fingerprint) {
      // Cambio de dispositivo detectado: marcar para re-verificación y notificar
      base44.entities.DriverProfile.update(driverProfile.id, {
        device_verification_required: true,
        is_online: false,
      }).then(() => {
        setDriverProfile({
          ...driverProfile,
          device_verification_required: true,
          is_online: false,
        });
        // Notificar al conductor
        base44.functions.invoke('sendNotification', {
          user_email: user.email,
          type: 'device_change',
          title: '🔐 Cambio de dispositivo detectado',
          message: 'Detectamos que accediste desde un dispositivo diferente. Debes verificar tu identidad nuevamente para activarte.',
          channels: ['push', 'email'],
        }).catch(() => {});
      });
    }
  }, [driverProfile?.id]);

  const quickLinks = [
    { icon: DollarSign, label: "Earnings", desc: "View detailed earnings", href: "DriverEarnings" },
    { icon: Car, label: "Trip History", desc: "View completed trips", href: "RideHistory" },
    { icon: Car, label: "Vehicle", desc: "Manage vehicle", href: "VehicleManagement" },
    { icon: LifeBuoy, label: "Support", desc: "Report a payment or ride issue", href: "DriverSupport" }
  ];

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <DashboardHeader title="Driver Dashboard" user={user} />

      <div className="space-y-8 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-extrabold text-foreground">Welcome, {user.full_name || user.email}!</h2>
            <p className="text-muted-foreground mt-1">Ready to earn today?</p>
          </div>
          {driverProfile && (
            <div className={!driverProfile.address_verified ? "opacity-50 pointer-events-none" : ""}>
              <OnlineToggle
                driverEmail={user.email}
                driverProfile={driverProfile}
                isOnline={driverProfile.is_online || false}
                onStatusChange={toggleOnline}
              />
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, index) => (
            <StatCard key={index} {...stat} />
          ))}
        </div>

        {driverProfile && !driverProfile.address_verified && (
          <div className="flex items-center gap-3 p-4 rounded-xl bg-amber-500/10 border border-amber-500/30">
            <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0" />
            <p className="text-sm font-medium">
              Debes verificar tu dirección para poder recibir solicitudes de viaje.
            </p>
          </div>
        )}

        <AddressVerification
          driverProfile={driverProfile}
          onVerified={(verified) => {
            setDriverProfile({
              ...driverProfile,
              ...verified,
              address_verified: true
            });
          }}
        />

        {driverProfile?.nationality && driverProfile?.dual_nationality &&
          driverProfile.nationality !== driverProfile.dual_nationality && (
          <ProofOfAddressUpload
            driverProfile={driverProfile}
            onVerified={(data) => {
              setDriverProfile({
                ...driverProfile,
                proof_of_address_verified: data.verified,
                proof_of_address_match_count: data.match_count
              });
            }}
          />
        )}

        <RideRequestAlert driverProfile={driverProfile} userEmail={user.email} />

        <ActiveRideTracker userEmail={user.email} />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {quickLinks.map((link, index) => (
            <QuickLinkCard key={index} {...link} />
          ))}
        </div>
      </div>

      <AIChat role="driver" />
    </>
  );
}