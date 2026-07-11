import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MapPin, Navigation, Clock, Calendar, Car, Loader2, DollarSign, Users } from "lucide-react";
import GoogleMapLoader from "../maps/GoogleMapLoader";
import AddressAutocomplete from "../maps/AddressAutocomplete";

export default function CorporateBookingForm({ user, onTripCreated }) {
  const [pickup, setPickup] = useState(null);
  const [dropoff, setDropoff] = useState(null);
  const [passengerEmail, setPassengerEmail] = useState(user?.email || "");
  const [serviceTypeId, setServiceTypeId] = useState("");
  const [bookingType, setBookingType] = useState("now");
  const [scheduledDate, setScheduledDate] = useState("");
  const [scheduledTime, setScheduledTime] = useState("");
  const [fare, setFare] = useState(null);
  const [loadingFare, setLoadingFare] = useState(false);

  const { data: serviceTypes = [] } = useQuery({
    queryKey: ["activeServiceTypes"],
    queryFn: () => base44.entities.ServiceType.filter({ business_status: true }),
  });

  const { data: cities = [] } = useQuery({
    queryKey: ["cities"],
    queryFn: () => base44.entities.City.filter({ business_status: true }),
  });

  useEffect(() => {
    if (pickup && dropoff && serviceTypeId && cities.length > 0) {
      calculateFare();
    } else {
      setFare(null);
    }
  }, [pickup, dropoff, serviceTypeId]);

  const calculateFare = async () => {
    setLoadingFare(true);
    try {
      const cityId = cities[0]?.id;
      const scheduledDateTime = bookingType === "schedule" && scheduledDate && scheduledTime
        ? new Date(`${scheduledDate}T${scheduledTime}`).toISOString() : null;

      const { data } = await base44.functions.invoke("calculateAdvancedFare", {
        pickup: { lat: pickup.lat, lng: pickup.lng },
        dropoff: { lat: dropoff.lat, lng: dropoff.lng },
        service_type_id: serviceTypeId,
        city_id: cityId,
        scheduled_time: scheduledDateTime,
      });

      if (data.success) {
        setFare(data.fare);
      }
    } catch (err) {
      console.error("Fare error:", err);
    } finally {
      setLoadingFare(false);
    }
  };

  const createMutation = useMutation({
    mutationFn: (rideData) => base44.entities.Ride.create(rideData),
    onSuccess: () => {
      onTripCreated();
      setPickup(null);
      setDropoff(null);
      setPassengerEmail(user?.email || "");
      setServiceTypeId("");
      setFare(null);
      setBookingType("now");
      setScheduledDate("");
      setScheduledTime("");
    },
  });

  const handleBook = () => {
    if (!pickup || !dropoff || !serviceTypeId || !passengerEmail) return;

    createMutation.mutate({
      passenger_email: passengerEmail,
      dispatcher_email: user.email,
      pickup_location: pickup.address,
      pickup_lat: pickup.lat,
      pickup_lng: pickup.lng,
      dropoff_location: dropoff.address,
      dropoff_lat: dropoff.lat,
      dropoff_lng: dropoff.lng,
      passenger_offer: fare?.total || 0,
      status: "requested",
      service_type_id: serviceTypeId,
      distance_km: fare ? fare.distance : null,
      duration_minutes: fare ? fare.time : null,
      scheduled_date: bookingType === "schedule" ? scheduledDate : null,
      scheduled_time: bookingType === "schedule" ? scheduledTime : null,
    });
  };

  return (
    <Card className="bg-card border-border">
      <CardContent className="p-4 space-y-4">
        <div className="flex items-center gap-2">
          <Car className="w-5 h-5 text-brand" />
          <h3 className="font-bold text-foreground">New Ride Request</h3>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <Button
            size="sm"
            variant={bookingType === "now" ? "default" : "outline"}
            onClick={() => setBookingType("now")}
            className={bookingType === "now" ? "bg-brand hover:bg-brand-dark" : ""}
          >
            <Clock className="w-3.5 h-3.5 mr-1" /> Now
          </Button>
          <Button
            size="sm"
            variant={bookingType === "schedule" ? "default" : "outline"}
            onClick={() => setBookingType("schedule")}
            className={bookingType === "schedule" ? "bg-brand hover:bg-brand-dark" : ""}
          >
            <Calendar className="w-3.5 h-3.5 mr-1" /> Schedule
          </Button>
        </div>

        {bookingType === "schedule" && (
          <div className="grid grid-cols-2 gap-2">
            <Input type="date" value={scheduledDate} onChange={(e) => setScheduledDate(e.target.value)} min={new Date().toISOString().split("T")[0]} />
            <Input type="time" value={scheduledTime} onChange={(e) => setScheduledTime(e.target.value)} />
          </div>
        )}

        <div>
          <Label className="text-xs flex items-center gap-1 mb-1"><MapPin className="w-3 h-3 text-green-500" /> Pickup</Label>
          <GoogleMapLoader>
            <AddressAutocomplete onPlaceSelected={setPickup} placeholder="Set pickup location" />
          </GoogleMapLoader>
        </div>

        <div>
          <Label className="text-xs flex items-center gap-1 mb-1"><MapPin className="w-3 h-3 text-red-500" /> Destination</Label>
          <GoogleMapLoader>
            <AddressAutocomplete onPlaceSelected={setDropoff} placeholder="Set destination" />
          </GoogleMapLoader>
        </div>

        <div>
          <Label className="text-xs mb-1 block">Service Type</Label>
          <Select value={serviceTypeId} onValueChange={setServiceTypeId}>
            <SelectTrigger className="h-9"><SelectValue placeholder="Select service" /></SelectTrigger>
            <SelectContent>
              {serviceTypes.map((st) => (
                <SelectItem key={st.id} value={st.id}>{st.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label className="text-xs flex items-center gap-1 mb-1"><Users className="w-3 h-3" /> Passenger Email</Label>
          <Input value={passengerEmail} onChange={(e) => setPassengerEmail(e.target.value)} placeholder="passenger@email.com" className="h-9" />
        </div>

        {loadingFare && (
          <div className="flex items-center justify-center py-2">
            <Loader2 className="w-4 h-4 animate-spin text-brand" />
            <span className="ml-2 text-xs text-muted-foreground">Calculating fare...</span>
          </div>
        )}

        {fare && !loadingFare && (
          <div className="grid grid-cols-3 gap-2 p-3 bg-accent/10 rounded-lg text-center">
            <div>
              <p className="text-[10px] text-muted-foreground">Distance</p>
              <p className="text-sm font-bold text-foreground">{fare.total_distance?.toFixed(1) || "—"} km</p>
            </div>
            <div>
              <p className="text-[10px] text-muted-foreground">Time</p>
              <p className="text-sm font-bold text-foreground">{Math.round(fare.total_time || 0)} min</p>
            </div>
            <div>
              <p className="text-[10px] text-muted-foreground">Fare</p>
              <p className="text-sm font-bold text-brand">${fare.total?.toFixed(2)}</p>
            </div>
          </div>
        )}

        <Button
          onClick={handleBook}
          disabled={createMutation.isPending || !pickup || !dropoff || !serviceTypeId || !passengerEmail}
          className="w-full bg-brand hover:bg-brand-dark h-12 font-semibold"
        >
          {createMutation.isPending ? (
            <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Creating...</>
          ) : (
            <><Car className="w-4 h-4 mr-2" /> Book {bookingType === "now" ? "Now" : "Later"}</>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}