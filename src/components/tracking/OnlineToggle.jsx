import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { base44 } from "@/api/base44Client";
import { Zap, ZapOff, ShieldAlert } from "lucide-react";
import { motion } from "framer-motion";
import FacialVerificationGate from "@/components/driver/FacialVerificationGate";

function getDeviceFingerprint() {
  if (typeof navigator === "undefined") return "";
  const parts = [
    navigator.userAgent,
    navigator.language,
    screen.width + "x" + screen.height,
    new Date().getTimezoneOffset(),
    Intl.DateTimeFormat().resolvedOptions().timeZone,
  ];
  return btoa(parts.join("|"));
}

export default function OnlineToggle({ driverEmail, driverProfile, isOnline, onStatusChange }) {
  const [showFaceGate, setShowFaceGate] = useState(false);
  const [busy, setBusy] = useState(false);
  const [accessBlocked, setAccessBlocked] = useState(false);
  const [deviceWarning, setDeviceWarning] = useState(
    driverProfile?.device_verification_required === true
  );
  const [verificationBlocked, setCheckrBlocked] = useState(false);

  const hasValidToken = () => {
    if (!driverProfile?.face_verification_expires) return false;
    return new Date(driverProfile.face_verification_expires) > new Date();
  };

  const goOnline = async (verifiedToken) => {
    setBusy(true);
    try {
      const profiles = await base44.entities.DriverProfile.filter({ user_email: driverEmail });
      // Sin verificación de antecedentes aprobada no se puede pasar a "en línea"
      if (!profiles[0] || profiles[0].background_check_status !== "approved") {
        setCheckrBlocked(true);
        return;
      }
      setCheckrBlocked(false);
      await base44.entities.DriverProfile.update(profiles[0].id, {
        is_online: true,
      });
      setDeviceWarning(false);
      onStatusChange?.(true);
    } catch (err) {
      console.error("Error going online:", err);
    } finally {
      setBusy(false);
    }
  };

  const handleToggle = async (checked) => {
    if (checked) {
      // Access rule: must have an active subscription or a day pass with credits
      setBusy(true);
      let allowed = true;
      try {
        const res = await base44.functions.invoke("checkDriverAccess", {});
        if (res?.data && res.data.hasAccess === false) allowed = false;
      } catch (err) {
        // Server-side checks in acceptRide/findNearbyDrivers still enforce access
      } finally {
        setBusy(false);
      }
      if (!allowed) {
        setAccessBlocked(true);
        return;
      }
      setAccessBlocked(false);
      // Going online: require facial verification if no valid token or device change
      if (!hasValidToken() || driverProfile?.device_verification_required) {
        setShowFaceGate(true);
        return;
      }
      // Has valid token — go online directly
      goOnline();
    } else {
      // Going offline
      setBusy(true);
      base44.entities.DriverProfile.filter({ user_email: driverEmail })
        .then((profiles) => {
          if (profiles[0]) {
            return base44.entities.DriverProfile.update(profiles[0].id, {
              is_online: false,
            });
          }
        })
        .then(() => onStatusChange?.(false))
        .finally(() => setBusy(false));
    }
  };

  const handleVerified = (data) => {
    setShowFaceGate(false);
    goOnline(data?.face_verification_token);
  };

  return (
    <>
      <Card className={`border-2 ${isOnline ? "border-green-500 bg-green-50 dark:bg-green-950/20" : "border-border"}`}>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <motion.div
                animate={isOnline ? { scale: [1, 1.1, 1] } : {}}
                transition={{ repeat: Infinity, duration: 2 }}
                className={`w-16 h-16 rounded-full flex items-center justify-center ${
                  isOnline
                    ? "bg-gradient-to-br from-green-500 to-green-600"
                    : "bg-gray-300 dark:bg-gray-700"
                }`}
              >
                {isOnline ? (
                  <Zap className="w-8 h-8 text-white" />
                ) : (
                  <ZapOff className="w-8 h-8 text-muted-foreground" />
                )}
              </motion.div>

              <div>
                <p className="text-xl font-bold text-foreground">
                  {isOnline ? "You're Online" : "You're Offline"}
                </p>
                <p className="text-sm text-muted-foreground">
                  {isOnline
                    ? "Receiving ride requests"
                    : "Toggle to activate and receive requests"}
                </p>
                {isOnline && (
                  <p className="text-xs text-green-600 dark:text-green-400 mt-1 flex items-center gap-1">
                    <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                    Facial verification active
                  </p>
                )}
              </div>
            </div>

            <Switch
              checked={isOnline}
              onCheckedChange={handleToggle}
              disabled={busy}
              className="data-[state=checked]:bg-green-500"
            />
          </div>

          {verificationBlocked && !isOnline && (
            <div className="mt-4 flex items-start gap-2 p-3 rounded-lg bg-red-500/10 border border-red-500/30">
              <ShieldAlert className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-medium text-red-700 dark:text-red-300">Background check pending approval</p>
                <p className="text-red-600 dark:text-red-400 text-xs mt-0.5">
                  Your carrier must submit your verification and a JoltCab admin must approve it before you can go online.
                </p>
              </div>
            </div>
          )}

          {deviceWarning && !isOnline && (
            <div className="mt-4 flex items-start gap-2 p-3 rounded-lg bg-amber-500/10 border border-amber-500/30">
              <ShieldAlert className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-medium text-amber-700 dark:text-amber-300">
                  Cambio de dispositivo detectado
                </p>
                <p className="text-amber-600 dark:text-amber-400 text-xs mt-0.5">
                  Debes verificar tu identidad nuevamente para activarte.
                </p>
              </div>
            </div>
          )}

          {accessBlocked && !isOnline && (
            <div className="mt-4 flex items-start gap-3 p-3 rounded-lg bg-amber-500/10 border border-amber-500/30">
              <ShieldAlert className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
              <div className="text-sm flex-1">
                <p className="font-medium text-amber-700 dark:text-amber-300">Necesitas acceso activo</p>
                <p className="text-amber-600 dark:text-amber-400 text-xs mt-0.5">
                  Suscríbete o recarga un paquete del día para ponerte en línea y aceptar viajes.
                </p>
                <Link to="/DriverAccess">
                  <Button size="sm" className="mt-2">Suscribirme o recargar</Button>
                </Link>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <FacialVerificationGate
        open={showFaceGate}
        onClose={() => setShowFaceGate(false)}
        deviceFingerprint={getDeviceFingerprint()}
        onVerified={handleVerified}
      />
    </>
  );
}