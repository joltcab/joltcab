import React, { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { base44 } from "@/api/base44Client";
import { MapPin, Navigation, User, CheckCircle, XCircle, Loader2 } from "lucide-react";
import GoogleMapLoader from "../maps/GoogleMapLoader";
import RouteMap from "../maps/RouteMap";
import ExtraPassengers from "./ExtraPassengers";

export default function ActiveRideTracker({ userEmail }) {
  const [ride, setRide] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const load = async () => {
    if (!userEmail) {
      setLoading(false);
      return;
    }
    try {
      const res = await base44.functions.invoke("driverRideConsole", { action: "active" });
      setRide(res.data?.ride || null);
    } catch (e) {
      setError("No se pudo cargar el viaje activo.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [userEmail]);

  const act = async (action) => {
    if (!ride) return;
    setBusy(true);
    setError("");
    try {
      const res = await base44.functions.invoke("driverRideConsole", {
        action,
        ride_id: ride.id,
      });
      if (res.data?.error) {
        setError(res.data.error);
        return;
      }
      if (action === "cancel" || action === "complete") setRide(null);
      else setRide(res.data.ride);
    } catch (e) {
      setError("No se pudo actualizar el viaje.");
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6 flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="w-4 h-4 animate-spin" /> Cargando viaje activo…
        </CardContent>
      </Card>
    );
  }

  if (!ride) {
    return error ? (
      <Card>
        <CardContent className="p-6 text-sm text-red-600 dark:text-red-400">{error}</CardContent>
      </Card>
    ) : null;
  }

  const isEnRoute = ride.status === "accepted";
  const isInProgress = ride.status === "in_progress";
  const hasCoords = ride.pickup_lat && ride.dropoff_lat;

  return (
    <div className="space-y-4">
      <Card className="border-2 border-brand">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <Badge className="bg-brand">
              {isEnRoute ? "En camino a la recogida" : "Servicio en curso"}
            </Badge>
            <span className="text-sm text-muted-foreground">
              {ride.created_date ? new Date(ride.created_date).toLocaleTimeString() : ""}
            </span>
          </div>

          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-green-600 dark:text-green-400 mt-1" />
              <div>
                <p className="font-semibold text-foreground">Recogida</p>
                <p className="text-sm text-muted-foreground">{ride.pickup_location}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-red-600 dark:text-red-400 mt-1" />
              <div>
                <p className="font-semibold text-foreground">Destino</p>
                <p className="text-sm text-muted-foreground">{ride.dropoff_location}</p>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t flex items-center justify-between">
            <span className="font-semibold text-foreground">Tarifa del servicio</span>
            <span className="text-2xl font-bold text-brand">
              ${Number(ride.agreed_price || 0).toFixed(2)}
            </span>
          </div>

          {error && <p className="mt-3 text-sm text-red-600 dark:text-red-400">{error}</p>}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <User className="w-5 h-5" />
            Pasajero titular
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="font-semibold text-foreground">{ride.passenger_email}</p>
          <p className="text-sm text-muted-foreground">
            {ride.carrier_name || "Carrier afiliado"} · {ride.payment_method || "efectivo"}
          </p>
        </CardContent>
      </Card>

      <ExtraPassengers ride={ride} onUpdated={setRide} />

      {hasCoords && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Navigation className="w-5 h-5" />
              Ruta
            </CardTitle>
          </CardHeader>
          <CardContent>
            <GoogleMapLoader>
              <RouteMap
                pickup={{ lat: ride.pickup_lat, lng: ride.pickup_lng, address: ride.pickup_location }}
                dropoff={{ lat: ride.dropoff_lat, lng: ride.dropoff_lng, address: ride.dropoff_location }}
                height="300px"
              />
            </GoogleMapLoader>
          </CardContent>
        </Card>
      )}

      <div className="flex gap-3">
        {isEnRoute && (
          <Button
            className="flex-1 bg-green-600 hover:bg-green-700 h-14"
            onClick={() => act("start")}
            disabled={busy}
          >
            {busy ? <Loader2 className="w-5 h-5 mr-2 animate-spin" /> : <CheckCircle className="w-5 h-5 mr-2" />}
            Iniciar servicio
          </Button>
        )}

        {isInProgress && (
          <Button
            className="flex-1 bg-brand hover:bg-brand-dark h-14"
            onClick={() => act("complete")}
            disabled={busy}
          >
            {busy ? <Loader2 className="w-5 h-5 mr-2 animate-spin" /> : <CheckCircle className="w-5 h-5 mr-2" />}
            Completar servicio
          </Button>
        )}

        <Button variant="destructive" className="h-14" onClick={() => act("cancel")} disabled={busy}>
          <XCircle className="w-5 h-5 mr-2" />
          Cancelar
        </Button>
      </div>
    </div>
  );
}