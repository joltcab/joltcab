import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { createPageUrl } from "@/utils";
import PassengerTrackingView from "../components/tracking/PassengerTrackingView";
import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function TrackRide() {
  const [user, setUser] = useState(null);
  const [rideId, setRideId] = useState(null);

  useEffect(() => {
    loadUser();
    const params = new URLSearchParams(window.location.search);
    setRideId(params.get("id"));
  }, []);

  const loadUser = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);
    } catch (error) {
      window.location.href = createPageUrl("PassengerAuth");
    }
  };

  const { data: ride, isLoading } = useQuery({
    queryKey: ["trackRide", rideId],
    queryFn: async () => {
      const rides = await base44.entities.Ride.filter({ id: rideId });
      return rides[0];
    },
    enabled: !!rideId,
    refetchInterval: 5000, // Refetch every 5 seconds to check status
  });

  if (isLoading || !user || !ride) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-12 h-12 border-4 border-[#15B46A] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  // Check if ride can be tracked
  const trackableStatuses = ['accepted', 'in_progress', 'arrived'];
  if (!trackableStatuses.includes(ride.status)) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            This ride cannot be tracked. Status: {ride.status}
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      <PassengerTrackingView ride={ride} />
    </div>
  );
}