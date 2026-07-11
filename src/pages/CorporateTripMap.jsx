import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import GoogleMapLoader from "@/components/maps/GoogleMapLoader";
import RouteMap from "@/components/maps/RouteMap";
import DashboardHeader from "@/components/shared/DashboardHeader";
import CorporateSidebar from "@/components/corporate/CorporateSidebar";
import AIChat from "@/components/AIChat";
import { createPageUrl } from "@/utils";
import { Loader2, ArrowLeft, MapPin, User, Car, Calendar, DollarSign, CreditCard, CheckCircle, XCircle, Clock } from "lucide-react";
import moment from "moment";

const STATUS_LABEL = {
  requested: "Waiting",
  negotiating: "Negotiating",
  accepted: "Accepted",
  in_progress: "In Trip",
  completed: "Completed",
  cancelled: "Cancelled",
  emergency: "Emergency",
};

const STATUS_BADGE = {
  requested: "bg-yellow-100 text-yellow-800 dark:bg-yellow-500/15 dark:text-yellow-400",
  negotiating: "bg-yellow-100 text-yellow-800 dark:bg-yellow-500/15 dark:text-yellow-400",
  accepted: "bg-blue-100 text-blue-800 dark:bg-blue-500/15 dark:text-blue-400",
  in_progress: "bg-brand/15 text-brand",
  completed: "bg-green-100 text-green-800 dark:bg-green-500/15 dark:text-green-400",
  cancelled: "bg-red-100 text-red-800 dark:bg-red-500/15 dark:text-red-400",
  emergency: "bg-red-100 text-red-800 dark:bg-red-500/15 dark:text-red-400",
};

function DetailRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center gap-3 py-2.5 border-b border-border last:border-0">
      <Icon className="w-4 h-4 text-muted-foreground shrink-0" />
      <span className="text-sm text-muted-foreground w-32 shrink-0">{label}</span>
      <span className="text-sm font-medium text-foreground text-right ml-auto">{value || "—"}</span>
    </div>
  );
}

export default function CorporateTripMap() {
  const [user, setUser] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const urlParams = new URLSearchParams(window.location.search);
  const rideId = urlParams.get("ride_id");

  useEffect(() => { loadUser(); }, []);

  const loadUser = async () => {
    try { setUser(await base44.auth.me()); }
    catch { window.location.href = createPageUrl("UniversalLogin"); }
  };

  const { data: ride, isLoading } = useQuery({
    queryKey: ["corpTripMap", rideId],
    queryFn: async () => {
      const rides = await base44.entities.Ride.filter({ id: rideId });
      return rides[0];
    },
    enabled: !!rideId,
  });

  const { data: passengerName } = useQuery({
    queryKey: ["corpTripPassenger", ride?.passenger_email],
    queryFn: async () => {
      const { data } = await base44.functions.invoke("listCorporateUsers", {});
      if (data?.success) {
        const u = data.users.find(u => u.email === ride.passenger_email);
        return u?.full_name || ride.passenger_email;
      }
      return ride.passenger_email;
    },
    enabled: !!ride?.passenger_email,
  });

  const { data: driverName } = useQuery({
    queryKey: ["corpTripDriver", ride?.driver_email],
    queryFn: async () => {
      const drivers = await base44.entities.User.filter({ email: ride.driver_email });
      return drivers[0]?.full_name || ride.driver_email;
    },
    enabled: !!ride?.driver_email,
  });

  if (!user || isLoading || !ride) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-brand" />
      </div>
    );
  }

  const amount = ride.agreed_price || ride.passenger_offer || 0;
  const isCompleted = ride.status === "completed";
  const isCancelled = ride.status === "cancelled";
  const pickup = (ride.pickup_lat && ride.pickup_lng) ? { lat: ride.pickup_lat, lng: ride.pickup_lng } : null;
  const dropoff = (ride.dropoff_lat && ride.dropoff_lng) ? { lat: ride.dropoff_lat, lng: ride.dropoff_lng } : null;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <DashboardHeader sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} title="Trip Map" user={user} />

      <div className="flex-1 flex">
        <CorporateSidebar user={user} sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

        <div className="flex-1 p-6 space-y-4 overflow-x-auto">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-extrabold text-foreground flex items-center gap-2">
                <MapPin className="w-7 h-7 text-brand" /> Trip Map
              </h2>
              <p className="text-muted-foreground mt-1">Trip #{ride.id.slice(-6).toUpperCase()}</p>
            </div>
            <Button variant="outline" onClick={() => window.location.href = createPageUrl("CorporateTrips")}>
              <ArrowLeft className="w-4 h-4 mr-2" /> Back to Requests
            </Button>
          </div>

          {/* Map */}
          <Card className="overflow-hidden">
            <div className="h-[450px] w-full">
              {pickup && dropoff ? (
                <GoogleMapLoader>
                  <RouteMap pickup={pickup} dropoff={dropoff} height="450px" />
                </GoogleMapLoader>
              ) : (
                <div className="h-full flex items-center justify-center text-muted-foreground">
                  <div className="text-center">
                    <MapPin className="w-10 h-10 mx-auto mb-2 opacity-30" />
                    <p>Location coordinates not available for this trip</p>
                  </div>
                </div>
              )}
            </div>
          </Card>

          {/* Trip Details Table */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <User className="w-5 h-5 text-brand" /> Trip Information
              </CardTitle>
            </CardHeader>
            <CardContent>
              <DetailRow icon={User} label="User Name" value={passengerName} />
              <DetailRow icon={Car} label="Provider" value={driverName} />
              <DetailRow icon={Calendar} label="Date & Time" value={moment(ride.scheduled_date || ride.created_date).format("DD MMM 'YY hh:mm a")} />
              <DetailRow icon={MapPin} label="Pickup" value={ride.pickup_location} />
              <DetailRow icon={MapPin} label="Destination" value={ride.dropoff_location} />
            </CardContent>
          </Card>

          {/* Status & Payment Table */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <DollarSign className="w-5 h-5 text-brand" /> Status & Payment
              </CardTitle>
            </CardHeader>
            <CardContent>
              <DetailRow
                icon={Clock}
                label="Status"
                value={
                  <Badge className={STATUS_BADGE[ride.status] || ""}>
                    {STATUS_LABEL[ride.status] || ride.status}
                  </Badge>
                }
              />
              <DetailRow icon={DollarSign} label="Amount" value={`$${Number(amount).toFixed(2)}`} />
              <DetailRow
                icon={CreditCard}
                label="Payment Mode"
                value={
                  <Badge variant={ride.payment_method === "cash" ? "secondary" : "default"}
                    className={ride.payment_method === "card" ? "bg-brand text-brand-foreground" : ""}>
                    {ride.payment_method ? ride.payment_method.charAt(0).toUpperCase() + ride.payment_method.slice(1) : "—"}
                  </Badge>
                }
              />
              <DetailRow
                icon={DollarSign}
                label="Payment Status"
                value={
                  isCompleted ? (
                    <Badge className="bg-green-600 text-white">Paid</Badge>
                  ) : isCancelled ? (
                    <Badge variant="destructive">N/A</Badge>
                  ) : (
                    <Badge variant="outline" className="border-yellow-500 text-yellow-600">Pending</Badge>
                  )
                }
              />
              <DetailRow
                icon={ride.status === "accepted" ? CheckCircle : ride.status === "cancelled" ? XCircle : Clock}
                label="Response"
                value={
                  ride.status === "accepted" || ride.status === "in_progress" || isCompleted ? (
                    <Badge className="bg-green-600 text-white">Accepted</Badge>
                  ) : isCancelled ? (
                    <Badge variant="destructive">Rejected</Badge>
                  ) : (
                    <Badge variant="outline" className="border-yellow-500 text-yellow-600">No Response</Badge>
                  )
                }
              />
            </CardContent>
          </Card>
        </div>
      </div>

      <AIChat role="corporate" />
    </div>
  );
}