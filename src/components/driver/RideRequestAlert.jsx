import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Bell, MapPin, Clock, DollarSign, Car, Loader2 } from "lucide-react";

export default function RideRequestAlert({ driverProfile, userEmail }) {
  const [pendingRides, setPendingRides] = useState([]);
  const [acceptingId, setAcceptingId] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!userEmail || !driverProfile) return;

    const loadPendingRides = async () => {
      try {
        const rides = await base44.entities.Ride.filter({ status: "requested" });
        const tenantId = driverProfile.tenant_id;
        const matching = (rides || []).filter(
          (r) => !r.tenant_id || !tenantId || r.tenant_id === tenantId
        );
        setPendingRides(matching);
      } catch (err) {
        console.error("Error loading pending rides:", err);
      }
    };

    loadPendingRides();

    const unsubscribe = base44.entities.Ride.subscribe((event) => {
      if (event.type === "create" && event.data?.status === "requested") {
        const tenantId = driverProfile.tenant_id;
        if (!event.data.tenant_id || !tenantId || event.data.tenant_id === tenantId) {
          setPendingRides((prev) => [event.data, ...prev]);
        }
      }
      if (event.type === "update" && event.data?.status !== "requested") {
        setPendingRides((prev) => prev.filter((r) => r.id !== event.data?.id));
      }
    });

    return () => {
      if (typeof unsubscribe === "function") unsubscribe();
    };
  }, [userEmail, driverProfile]);

  const handleAccept = async (ride) => {
    setAcceptingId(ride.id);
    setError(null);

    try {
      const { data } = await base44.functions.invoke("acceptRide", {
        ride_id: ride.id,
        face_verification_token: driverProfile.face_verification_token,
        vehicle_plate: driverProfile.vehicle_plate,
      });

      if (data?.success) {
        setPendingRides((prev) => prev.filter((r) => r.id !== ride.id));
      } else {
        setError(data?.error || "No se pudo aceptar el viaje.");
      }
    } catch (err) {
      setError(err?.response?.data?.error || err?.message || "Error al aceptar el viaje.");
    } finally {
      setAcceptingId(null);
    }
  };

  if (!driverProfile || pendingRides.length === 0) return null;

  return (
    <div className="space-y-3">
      {error && (
        <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-sm text-destructive">
          {error}
        </div>
      )}
      {pendingRides.map((ride) => (
        <Card key={ride.id} className="border-2 border-primary/30 shadow-lg">
          <CardContent className="p-4 space-y-3">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-primary/10">
                <Bell className="w-4 h-4 text-primary" />
              </div>
              <span className="font-bold text-sm">Nueva solicitud de viaje</span>
              <Badge variant="secondary" className="ml-auto text-xs">
                <Clock className="w-3 h-3 mr-1" />
                Disponible
              </Badge>
            </div>

            <div className="space-y-2 text-sm">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground">Recoger en</p>
                  <p className="font-medium">{ride.pickup_location}</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground">Destino</p>
                  <p className="font-medium">{ride.dropoff_location}</p>
                </div>
              </div>
            </div>

            {ride.passenger_offer && (
              <div className="flex items-center gap-2 p-2 rounded-lg bg-primary/5">
                <DollarSign className="w-4 h-4 text-primary" />
                <span className="font-bold">${ride.passenger_offer}</span>
                <span className="text-xs text-muted-foreground">oferta del pasajero</span>
              </div>
            )}

            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Car className="w-3 h-3" />
              <span>
                Usarás: {driverProfile.vehicle_make} {driverProfile.vehicle_model} (
                {driverProfile.vehicle_plate})
              </span>
            </div>

            <Button
              onClick={() => handleAccept(ride)}
              disabled={acceptingId === ride.id}
              className="w-full"
              size="lg"
            >
              {acceptingId === ride.id ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Aceptando...
                </>
              ) : (
                "Aceptar viaje"
              )}
            </Button>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}