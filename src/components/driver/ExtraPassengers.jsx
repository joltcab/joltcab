import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { base44 } from "@/api/base44Client";
import { Users, Minus, Plus, Loader2 } from "lucide-react";

const MAX_EXTRA = 6;

/**
 * El conductor agrega pasajeros adicionales durante el servicio.
 * Cada cambio recalcula la tarifa en el servidor con la tarjeta del carrier.
 */
export default function ExtraPassengers({ ride, onUpdated }) {
  const [count, setCount] = useState(ride.extra_passengers || 0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const apply = async (next) => {
    if (next < 0 || next > MAX_EXTRA || next === count) return;
    setSaving(true);
    setError("");
    try {
      const res = await base44.functions.invoke("driverRideConsole", {
        action: "recalculate",
        ride_id: ride.id,
        extra_passengers: next,
      });
      if (res.data?.error) {
        setError(res.data.error);
        return;
      }
      setCount(next);
      onUpdated?.(res.data.ride);
    } catch (e) {
      setError("No se pudo recalcular la tarifa. Intenta de nuevo.");
    } finally {
      setSaving(false);
    }
  };

  const breakdown = ride.fare_breakdown || [];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Users className="w-5 h-5" />
          Pasajeros
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-semibold text-foreground">
              {1 + count} {1 + count === 1 ? "pasajero" : "pasajeros"}
            </p>
            <p className="text-xs text-muted-foreground">
              Titular más {count} adicional{count === 1 ? "" : "es"}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              onClick={() => apply(count - 1)}
              disabled={saving || count === 0}
              aria-label="Quitar pasajero adicional"
            >
              <Minus className="w-4 h-4" />
            </Button>
            <Badge variant="secondary" className="min-w-10 justify-center text-base py-1">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : 1 + count}
            </Badge>
            <Button
              variant="outline"
              size="icon"
              onClick={() => apply(count + 1)}
              disabled={saving || count >= MAX_EXTRA}
              aria-label="Agregar pasajero adicional"
            >
              <Plus className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}

        <div className="rounded-lg border divide-y">
          {breakdown.length === 0 ? (
            <p className="p-3 text-sm text-muted-foreground">
              La tarifa se calcula al iniciar el servicio.
            </p>
          ) : (
            breakdown.map((line, i) => (
              <div key={i} className="flex items-center justify-between px-3 py-2 text-sm">
                <span className="text-muted-foreground">{line.label}</span>
                <span className="font-medium text-foreground">${Number(line.amount).toFixed(2)}</span>
              </div>
            ))
          )}
          <div className="flex items-center justify-between px-3 py-2 bg-muted/50">
            <span className="font-semibold text-foreground">Total del servicio</span>
            <span className="text-lg font-bold text-foreground">
              ${Number(ride.agreed_price || 0).toFixed(2)}
            </span>
          </div>
        </div>

        <p className="text-xs text-muted-foreground">
          El pasajero ve el total actualizado al instante. JoltCab no cobra comisión sobre el viaje.
        </p>
      </CardContent>
    </Card>
  );
}