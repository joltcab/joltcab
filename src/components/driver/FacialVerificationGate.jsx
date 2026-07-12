import React, { useState, useRef } from "react";
import { base44 } from "@/api/base44Client";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Loader2, Camera, ScanFace, CheckCircle2, AlertTriangle, ShieldCheck } from "lucide-react";

export default function FacialVerificationGate({
  open,
  onClose,
  deviceFingerprint,
  onVerified,
}) {
  const [step, setStep] = useState("intro"); // intro | capturing | verify | verifying | success | error
  const [selfieUrl, setSelfieUrl] = useState(null);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const fileInputRef = useRef(null);

  const reset = () => {
    setStep("intro");
    setSelfieUrl(null);
    setError(null);
    setResult(null);
  };

  const handleClose = () => {
    reset();
    onClose?.();
  };

  const handleCapture = async (file) => {
    if (!file) return;
    setStep("capturing");
    setError(null);

    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setSelfieUrl(file_url);
      setStep("verify");
    } catch (err) {
      setError("Error al subir la foto. Intenta nuevamente.");
      setStep("error");
    }
  };

  const handleVerify = async () => {
    setStep("verifying");
    setError(null);

    try {
      const { data } = await base44.functions.invoke("verifyDriverBeforeRide", {
        selfie_file_url: selfieUrl,
        device_fingerprint: deviceFingerprint,
      });

      if (data?.verified) {
        setResult(data);
        setStep("success");
        onVerified?.(data);
      } else {
        setError(data?.error || "La verificación facial falló.");
        setResult(data);
        setStep("error");
      }
    } catch (err) {
      setError(
        err?.response?.data?.error ||
          err?.message ||
          "Error en la verificación facial."
      );
      setStep("error");
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && handleClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-primary/10">
              <ScanFace className="w-6 h-6 text-primary" />
            </div>
            <div>
              <DialogTitle className="text-lg">Verificación Facial</DialogTitle>
              <DialogDescription className="text-sm">
                Verifica tu identidad para activarte y recibir viajes.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {/* INTRO */}
        {step === "intro" && (
          <div className="space-y-4 py-2">
            <div className="flex items-start gap-3 p-4 rounded-lg bg-primary/5 border border-primary/20">
              <ShieldCheck className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
              <div className="text-sm space-y-1">
                <p className="font-semibold">¿Por qué verificamos tu rostro?</p>
                <p className="text-muted-foreground">
                  Para garantizar que tú (el conductor verificado) seas quien
                  recibe los viajes. Una vez verificado, podrás aceptar viajes
                  mientras estés activo, sin necesidad de volver a tomarte una
                  selfie en cada viaje.
                </p>
              </div>
            </div>
            <div className="space-y-2 text-sm text-muted-foreground">
              <p className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                Toma una selfie ahora (sin conducir)
              </p>
              <p className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                La comparamos con tu identificación verificada
              </p>
              <p className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                Verificación válida 8 horas mientras estés activo
              </p>
            </div>
            <Button onClick={() => fileInputRef.current?.click()} className="w-full">
              <Camera className="w-4 h-4 mr-2" />
              Tomar selfie
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture="user"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleCapture(file);
              }}
            />
          </div>
        )}

        {/* CAPTURING */}
        {step === "capturing" && (
          <div className="flex flex-col items-center py-8 gap-3">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
            <p className="text-sm text-muted-foreground">Subiendo selfie...</p>
          </div>
        )}

        {/* VERIFY (preview) */}
        {step === "verify" && (
          <div className="space-y-4 py-2">
            {selfieUrl && (
              <div className="flex justify-center">
                <img
                  src={selfieUrl}
                  alt="Selfie"
                  className="w-32 h-32 rounded-full object-cover border-4 border-primary/30"
                />
              </div>
            )}
            <p className="text-sm text-center text-muted-foreground">
              ¿Es una foto clara de tu rostro? Confirma para verificar.
            </p>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => fileInputRef.current?.click()} className="flex-1">
                <Camera className="w-4 h-4 mr-2" />
                Retomar
              </Button>
              <Button onClick={handleVerify} className="flex-1">
                <ScanFace className="w-4 h-4 mr-2" />
                Verificar
              </Button>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture="user"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleCapture(file);
              }}
            />
          </div>
        )}

        {/* VERIFYING */}
        {step === "verifying" && (
          <div className="flex flex-col items-center py-8 gap-3">
            <div className="relative">
              <ScanFace className="w-12 h-12 text-primary" />
              <Loader2 className="w-12 h-12 animate-spin text-primary absolute inset-0" />
            </div>
            <p className="text-sm font-medium">Verificando tu identidad...</p>
            <p className="text-xs text-muted-foreground">
              Comparando con tu identificación gubernamental
            </p>
          </div>
        )}

        {/* SUCCESS */}
        {step === "success" && (
          <div className="flex flex-col items-center py-6 gap-4">
            <div className="p-3 rounded-full bg-green-500/10">
              <CheckCircle2 className="w-12 h-12 text-green-600 dark:text-green-400" />
            </div>
            <div className="text-center space-y-1">
              <p className="font-semibold text-lg">¡Verificación exitosa!</p>
              <p className="text-sm text-muted-foreground">
                Ya estás activo. Puedes recibir y aceptar viajes durante las
                próximas 8 horas sin volver a verificarte.
              </p>
            </div>
            <Button onClick={handleClose} className="w-full">
              Continuar
            </Button>
          </div>
        )}

        {/* ERROR */}
        {step === "error" && (
          <div className="space-y-4 py-2">
            <div className="flex items-start gap-3 p-4 rounded-lg bg-destructive/10 border border-destructive/20">
              <AlertTriangle className="w-5 h-5 text-destructive mt-0.5 flex-shrink-0" />
              <div className="space-y-1">
                <p className="font-semibold text-sm text-destructive">Verificación fallida</p>
                <p className="text-sm text-destructive">{error}</p>
              </div>
            </div>
            {result?.identity_lending_detected && (
              <div className="flex items-start gap-3 p-4 rounded-lg bg-red-500/10 border border-red-500/30">
                <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400 mt-0.5 flex-shrink-0" />
                <p className="text-xs text-red-700 dark:text-red-300">
                  Se detectó un posible préstamo de identidad. Esta acción ha
                  sido reportada a los administradores.
                </p>
              </div>
            )}
            <Button onClick={reset} variant="outline" className="w-full">
              Intentar nuevamente
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}