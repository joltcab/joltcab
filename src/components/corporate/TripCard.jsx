import React, { useState } from "react";
import { Card } from "@/components/ui/card";
import { X } from "lucide-react";
import moment from "moment";

export default function TripCard({ trip, isSelected, onSelect, onCancel }) {
  const statusColors = {
    requested: "border-l-red-500",
    negotiating: "border-l-orange-500",
    accepted: "border-l-blue-500",
    in_progress: "border-l-green-500",
  };

  const borderColor = statusColors[trip.status] || "border-l-muted";

  return (
    <Card
      className={`p-3 mb-2 cursor-pointer transition-all border-l-4 ${borderColor} ${
        isSelected ? "ring-2 ring-brand bg-accent/10" : "hover:bg-accent/5"
      }`}
      onClick={() => onSelect(trip)}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <h6 className="font-bold text-sm text-foreground truncate">
            #{trip.id?.slice(-6).toUpperCase()}
          </h6>
          <p className="text-xs text-muted-foreground truncate">
            {trip.pickup_location || "Pickup not set"}
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">
            {moment(trip.created_date).format("DD MMM 'YY hh:mm a")}
          </p>
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onCancel(trip);
          }}
          className="text-muted-foreground hover:text-destructive transition-colors flex-shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </Card>
  );
}