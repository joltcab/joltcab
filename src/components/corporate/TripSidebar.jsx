import React, { useState } from "react";
import { Card } from "@/components/ui/card";
import TripCard from "./TripCard";
import { Inbox, CheckCircle, Car, Loader2 } from "lucide-react";

export default function TripSidebar({ rides, selectedTripId, onSelectTrip, onCancelTrip, loading }) {
  const [activeTab, setActiveTab] = useState("new");

  const tabs = [
    { id: "new", label: "New", icon: Inbox, statuses: ["requested", "negotiating"] },
    { id: "accepted", label: "Accepted", icon: CheckCircle, statuses: ["accepted"] },
    { id: "started", label: "Started", icon: Car, statuses: ["in_progress"] },
  ];

  const filteredRides = rides.filter((r) =>
    tabs.find((t) => t.id === activeTab)?.statuses.includes(r.status)
  );

  return (
    <Card className="h-full flex flex-col bg-card border-border">
      <div className="flex border-b border-border">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const count = rides.filter((r) => tab.statuses.includes(r.status)).length;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 flex items-center justify-center gap-1.5 py-3 text-xs font-semibold transition-colors ${
                activeTab === tab.id
                  ? "text-brand border-b-2 border-brand bg-accent/10"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {tab.label}
              {count > 0 && (
                <span className="bg-brand/20 text-brand px-1.5 rounded-full text-[10px]">
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="flex-1 overflow-y-auto p-2">
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-5 h-5 animate-spin text-brand" />
          </div>
        ) : filteredRides.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground text-sm">
            <Inbox className="w-8 h-8 mx-auto mb-2 opacity-30" />
            No {activeTab} requests
          </div>
        ) : (
          filteredRides.map((trip) => (
            <TripCard
              key={trip.id}
              trip={trip}
              isSelected={selectedTripId === trip.id}
              onSelect={onSelectTrip}
              onCancel={onCancelTrip}
            />
          ))
        )}
      </div>
    </Card>
  );
}