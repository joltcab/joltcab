import React, { useState, useEffect, useCallback } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { createPageUrl } from "@/utils";
import DashboardHeader from "@/components/shared/DashboardHeader";
import AIChat from "@/components/AIChat";
import TripSidebar from "@/components/corporate/TripSidebar";
import DispatchMap from "@/components/corporate/DispatchMap";
import CorporateBookingForm from "@/components/corporate/CorporateBookingForm";
import TripDetailPanel from "@/components/corporate/TripDetailPanel";
import { Button } from "@/components/ui/button";
import { Plus, Map as MapIcon, Loader2 } from "lucide-react";

export default function CorporateDashboard() {
  const [user, setUser] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [viewMode, setViewMode] = useState("map");
  const [selectedTrip, setSelectedTrip] = useState(null);
  const [rides, setRides] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [loadingRides, setLoadingRides] = useState(true);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);
    } catch (error) {
      window.location.href = createPageUrl("UniversalLogin");
    }
  };

  const fetchRides = useCallback(async () => {
    if (!user) return;
    try {
      const activeRides = await base44.entities.Ride.filter({
        dispatcher_email: user.email,
        status: { $in: ["requested", "negotiating", "accepted", "in_progress"] },
      }, "-created_date", 50);
      setRides(activeRides);
    } catch (err) {
      console.error("Error fetching rides:", err);
    } finally {
      setLoadingRides(false);
    }
  }, [user]);

  useEffect(() => {
    if (!user) return;
    fetchRides();
    const unsubscribe = base44.entities.Ride.subscribe((event) => {
      fetchRides();
    });
    const interval = setInterval(fetchRides, 10000);
    return () => { unsubscribe(); clearInterval(interval); };
  }, [user, fetchRides]);

  const fetchDrivers = useCallback(async () => {
    if (!user) return;
    try {
      const { data } = await base44.functions.invoke("findNearbyDrivers", {
        pickup_lat: 40.7128,
        pickup_lng: -74.006,
        max_distance_km: 50,
        limit: 30,
      });
      if (data?.success) setDrivers(data.drivers);
    } catch (err) {
      console.error("Driver fetch error:", err);
    }
  }, [user]);

  useEffect(() => {
    if (!user || viewMode !== "map") return;
    fetchDrivers();
    const interval = setInterval(fetchDrivers, 15000);
    return () => clearInterval(interval);
  }, [user, viewMode, fetchDrivers]);

  const handleSelectTrip = (trip) => {
    setSelectedTrip(trip);
    setViewMode("tripDetail");
    setSidebarOpen(false);
  };

  const handleCancelTrip = async (trip) => {
    if (!window.confirm("Cancel this trip?")) return;
    try {
      await base44.entities.Ride.update(trip.id, { status: "cancelled" });
      fetchRides();
      if (selectedTrip?.id === trip.id) {
        setSelectedTrip(null);
        setViewMode("map");
      }
    } catch (err) {
      console.error("Cancel error:", err);
    }
  };

  const handleNewRequest = () => {
    setSelectedTrip(null);
    setViewMode("newRequest");
    setSidebarOpen(false);
  };

  const handleTripCreated = () => {
    setViewMode("map");
    fetchRides();
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-brand" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <DashboardHeader
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        title="Corporate Dispatch"
        user={user}
      />

      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar - Trip List */}
        <div className={`${
          sidebarOpen ? "fixed inset-y-0 left-0 z-40 w-80" : "hidden"
        } md:relative md:w-80 md:block border-r border-border bg-background`}>
          <div className="h-full p-3">
            <TripSidebar
              rides={rides}
              selectedTripId={selectedTrip?.id}
              onSelectTrip={handleSelectTrip}
              onCancelTrip={handleCancelTrip}
              loading={loadingRides}
            />
          </div>
        </div>

        {/* Main Content - Map + Side Panel */}
        <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
          {/* Map Area */}
          <div className="flex-1 p-3 min-h-[400px]">
            <DispatchMap
              mode={viewMode === "tripDetail" ? "tripDetail" : viewMode === "newRequest" ? "newRequest" : "map"}
              drivers={drivers}
              trip={selectedTrip}
              pickup={viewMode === "newRequest" ? { lat: 40.7128, lng: -74.006 } : null}
            />
          </div>

          {/* Right Panel - Booking Form or Trip Detail */}
          <div className="lg:w-96 p-3 overflow-y-auto">
            {viewMode === "newRequest" ? (
              <CorporateBookingForm user={user} onTripCreated={handleTripCreated} />
            ) : viewMode === "tripDetail" && selectedTrip ? (
              <TripDetailPanel trip={selectedTrip} onClose={() => { setViewMode("map"); setSelectedTrip(null); }} />
            ) : (
              <div className="space-y-3">
                <Button onClick={handleNewRequest} className="w-full bg-brand hover:bg-brand-dark h-12">
                  <Plus className="w-4 h-4 mr-2" /> New Ride Request
                </Button>
                <div className="text-center py-8 text-muted-foreground text-sm">
                  <MapIcon className="w-10 h-10 mx-auto mb-2 opacity-30" />
                  Select a trip from the sidebar or create a new request
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <AIChat role="corporate" />
    </div>
  );
}