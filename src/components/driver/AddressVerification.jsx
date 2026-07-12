import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { MapPin, ShieldCheck, AlertTriangle, Loader2, CheckCircle2 } from "lucide-react";

export default function AddressVerification({ driverProfile, onVerified }) {
  const [address, setAddress] = useState(driverProfile?.registered_address || "");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const isVerified = driverProfile?.address_verified === true;

  const handleVerify = async () => {
    if (!address.trim()) {
      setError("Ingresa tu dirección completa");
      return;
    }
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const { data } = await base44.functions.invoke("verifyDriverAddress", {
        address: address.trim()
      });

      if (data?.success) {
        setResult(data.verified_address);
        if (onVerified) onVerified(data.verified_address);
      } else {
        setError(data?.error || "No se pudo verificar la dirección");
      }
    } catch (err) {
      const errMsg = err?.response?.data?.error || err?.message || "Error al verificar dirección";
      setError(errMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="border-2 border-primary/20">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10">
            <MapPin className="w-6 h-6 text-primary" />
          </div>
          <div>
            <CardTitle className="text-lg">Verificación de Dirección</CardTitle>
            <p className="text-sm text-muted-foreground mt-0.5">
              Debes estar registrado en el estado donde vas a recoger pasajeros
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {isVerified && !result && (
          <div className="flex items-start gap-3 p-4 rounded-lg bg-green-500/10 border border-green-500/20">
            <CheckCircle2 className="w-5 h-5 text-green-600 dark:text-green-400 mt-0.5 flex-shrink-0" />
            <div className="flex-1">
              <p className="font-semibold text-sm">Dirección verificada</p>
              <p className="text-sm text-muted-foreground mt-1">
                {driverProfile.registered_address}
              </p>
              <div className="flex flex-wrap gap-2 mt-2">
                {driverProfile.registered_state && (
                  <Badge variant="secondary" className="text-xs">
                    Estado: {driverProfile.registered_state}
                  </Badge>
                )}
                {driverProfile.registered_county && (
                  <Badge variant="secondary" className="text-xs">
                    Condado: {driverProfile.registered_county}
                  </Badge>
                )}
                {driverProfile.registered_city && (
                  <Badge variant="secondary" className="text-xs">
                    Ciudad: {driverProfile.registered_city}
                  </Badge>
                )}
              </div>
            </div>
          </div>
        )}

        {!isVerified && (
          <div className="flex items-start gap-3 p-4 rounded-lg bg-amber-500/10 border border-amber-500/20">
            <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-semibold text-sm">Verificación requerida</p>
              <p className="text-sm text-muted-foreground mt-1">
                No puedes recibir solicitudes de viaje hasta que verifiques tu dirección.
                Solo podrás recoger pasajeros en el estado donde estés registrado.
              </p>
            </div>
          </div>
        )}

        {result && (
          <div className="flex items-start gap-3 p-4 rounded-lg bg-green-500/10 border border-green-500/20">
            <ShieldCheck className="w-5 h-5 text-green-600 dark:text-green-400 mt-0.5 flex-shrink-0" />
            <div className="flex-1">
              <p className="font-semibold text-sm">¡Dirección verificada!</p>
              <p className="text-sm text-muted-foreground mt-1">{result.formatted_address}</p>
              <div className="flex flex-wrap gap-2 mt-2">
                {result.state && (
                  <Badge variant="secondary" className="text-xs">Estado: {result.state}</Badge>
                )}
                {result.county && (
                  <Badge variant="secondary" className="text-xs">Condado: {result.county}</Badge>
                )}
                {result.city && (
                  <Badge variant="secondary" className="text-xs">Ciudad: {result.city}</Badge>
                )}
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="flex items-start gap-3 p-4 rounded-lg bg-destructive/10 border border-destructive/20">
            <AlertTriangle className="w-5 h-5 text-destructive mt-0.5 flex-shrink-0" />
            <p className="text-sm text-destructive">{error}</p>
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="address">Dirección completa</Label>
          <Input
            id="address"
            placeholder="Ej: 123 Main St, Miami, FL 33101"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            disabled={loading}
          />
          <p className="text-xs text-muted-foreground">
            Incluye calle, número, ciudad, estado y código postal para mayor precisión.
          </p>
        </div>

        <Button
          onClick={handleVerify}
          disabled={loading || !address.trim()}
          className="w-full"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Verificando...
            </>
          ) : (
            <>
              <MapPin className="w-4 h-4 mr-2" />
              Verificar dirección
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}