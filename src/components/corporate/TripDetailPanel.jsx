import React from "react";
import { Card } from "@/components/ui/card";
import { MapPin, Navigation, Clock, DollarSign, X } from "lucide-react";
import moment from "moment";

export default function TripDetailPanel({ trip, onClose }) {
  if (!trip) return null;

  const tripTypes = {
    0: "User", 1: "User", 2: "Hotel", 3: "Dispatcher",
    6: "Provider", 7: "Corporate",
  };

  return (
    <Card className="p-4 bg-card border-border shadow-lg">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h6 className="font-bold text-sm text-foreground">
            Trip #{trip.id?.slice(-6).toUpperCase()}
          </h6>
          <p className="text-xs text-muted-foreground">
            {moment(trip.created_date).format("DD MMM 'YY hh:mm a")}
          </p>
        </div>
        <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 text-xs">
        <div>
          <p className="text-muted-foreground font-semibold">Passenger</p>
          <p className="text-foreground truncate">{trip.passenger_email}</p>
        </div>
        <div>
          <p className="text-muted-foreground font-semibold">Driver</p>
          <p className="text-foreground truncate">{trip.driver_email || "Not assigned"}</p>
        </div>
        <div className="col-span-2">
          <p className="text-muted-foreground font-semibold flex items-center gap-1">
            <MapPin className="w-3 h-3 text-green-500" /> Pickup
          </p>
          <p className="text-foreground">{trip.pickup_location}</p>
        </div>
        <div className="col-span-2">
          <p className="text-muted-foreground font-semibold flex items-center gap-1">
            <MapPin className="w-3 h-3 text-red-500" /> Destination
          </p>
          <p className="text-foreground">{trip.dropoff_location}</p>
        </div>
        {trip.distance_km && (
          <div>
            <p className="text-muted-foreground font-semibold flex items-center gap-1">
              <Navigation className="w-3 h-3" /> Distance
            </p>
            <p className="text-foreground">{trip.distance_km.toFixed(1)} km</p>
          </div>
        )}
        {trip.duration_minutes && (
          <div>
            <p className="text-muted-foreground font-semibold flex items-center gap-1">
              <Clock className="w-3 h-3" /> Duration
            </p>
            <p className="text-foreground">{Math.round(trip.duration_minutes)} min</p>
          </div>
        )}
        {trip.passenger_offer && (
          <div>
            <p className="text-muted-foreground font-semibold flex items-center gap-1">
              <DollarSign className="w-3 h-3" /> Fare
            </p>
            <p className="text-foreground font-bold">${trip.passenger_offer.toFixed(2)}</p>
          </div>
        )}
        {trip.scheduled_date && (
          <div>
            <p className="text-muted-foreground font-semibold">Scheduled</p>
            <p className="text-foreground">{trip.scheduled_date} {trip.scheduled_time}</p>
          </div>
        )}
      </div>
    </Card>
  );
}