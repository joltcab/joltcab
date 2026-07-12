import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  FileText,
  Upload,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
  Droplet,
  Flame,
  Wifi,
  Landmark
} from "lucide-react";

const BILL_TYPES = [
  { value: "electricity", label: "Electricidad", icon: Lightbulb },
  { value: "water", label: "Agua", icon: Droplet },
  { value: "gas", label: "Gas", icon: Flame },
  { value: "bank_statement", label: "Cuenta Bancaria", icon: Landmark },
  { value: "internet", label: "Internet", icon: Wifi },
];

export default function ProofOfAddressUpload({ driverProfile, onVerified }) {
  const [doc1Type, setDoc1Type] = useState(driverProfile?.proof_of_address_doc_1_type || "");
  const [doc2Type, setDoc2Type] = useState(driverProfile?.proof_of_address_doc_2_type || "");
  const [uploading1, setUploading1] = useState(false);
  const [uploading2, setUploading2] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const isVerified = driverProfile?.proof_of_address_verified === true;
  const hasAddress = driverProfile?.address_verified === true;

  const handleUpload = async (docNumber, file, billType) => {
    if (!file || !billType) return;

    const setUploading = docNumber === 1 ? setUploading1 : setUploading2;
    setUploading(true);
    setError(null);

    try {
      // 1. Subir el archivo
      const { file_url } = await base44.integrations.Core.UploadFile({ file });

      // 2. Actualizar el perfil del conductor
      const updateData = docNumber === 1
        ? { proof_of_address_doc_1_url: file_url, proof_of_address_doc_1_type: billType }
        : { proof_of_address_doc_2_url: file_url, proof_of_address_doc_2_type: billType };

      await base44.entities.DriverProfile.update(driverProfile.id, updateData);
      setResult({ success: true, message: `Comprobante ${docNumber} subido correctamente.` });
    } catch (err) {
      setError(err?.response?.data?.error || err?.message || "Error al subir el documento");
    } finally {
      setUploading(false);
    }
  };

  const handleVerify = async () => {
    setVerifying(true);
    setError(null);
    setResult(null);

    try {
      const { data } = await base44.functions.invoke("verifyProofOfAddress", {
        driver_email: driverProfile.user_email
      });

      if (data?.success) {
        setResult(data);
        if (data.verified && onVerified) onVerified(data);
      } else {
        setError(data?.error || "No se pudo verificar");
      }
    } catch (err) {
      setError(err?.response?.data?.error || err?.message || "Error al verificar");
    } finally {
      setVerifying(false);
    }
  };

  const hasDoc1 = driverProfile?.proof_of_address_doc_1_url;
  const hasDoc2 = driverProfile?.proof_of_address_doc_2_url;
  const canVerify = hasDoc1 && hasDoc2 && doc1Type && doc2Type && !isVerified;

  return (
    <Card className="border-2 border-primary/20">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10">
            <FileText className="w-6 h-6 text-primary" />
          </div>
          <div>
            <CardTitle className="text-lg">Comprobantes de Domicilio</CardTitle>
            <p className="text-sm text-muted-foreground mt-0.5">
              Sube 2 comprobantes recientes (máx. 3 meses). Al menos 1 debe coincidir con tu dirección verificada.
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        {!hasAddress && (
          <div className="flex items-start gap-3 p-4 rounded-lg bg-amber-500/10 border border-amber-500/20">
            <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 mt-0.5 flex-shrink-0" />
            <p className="text-sm">
              Primero debes verificar tu dirección antes de subir comprobantes de domicilio.
            </p>
          </div>
        )}

        {isVerified && (
          <div className="flex items-start gap-3 p-4 rounded-lg bg-green-500/10 border border-green-500/20">
            <CheckCircle2 className="w-5 h-5 text-green-600 dark:text-green-400 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-semibold text-sm">Comprobantes verificados</p>
              <p className="text-sm text-muted-foreground mt-1">
                {driverProfile.proof_of_address_match_count} de 2 comprobantes coinciden con tu dirección.
              </p>
            </div>
          </div>
        )}

        {/* Documento 1 */}
        <div className="space-y-2">
          <Label>Comprobante 1</Label>
          <div className="flex gap-2 flex-wrap">
            {BILL_TYPES.map((bill) => {
              const Icon = bill.icon;
              return (
                <button
                  key={bill.value}
                  onClick={() => setDoc1Type(bill.value)}
                  disabled={!hasAddress || uploading1}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm transition-colors ${
                    doc1Type === bill.value
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border hover:bg-muted"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {bill.label}
                </button>
              );
            })}
          </div>
          {doc1Type && (
            <div className="flex items-center gap-3 mt-2">
              <label className="cursor-pointer">
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  className="hidden"
                  disabled={uploading1}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleUpload(1, file, doc1Type);
                  }}
                />
                <span className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90">
                  {uploading1 ? (
                    <><Loader2 className="w-4 h-4 animate-spin" /> Subiendo...</>
                  ) : (
                    <><Upload className="w-4 h-4" /> {hasDoc1 ? "Reemplazar" : "Subir archivo"}</>
                  )}
                </span>
              </label>
              {hasDoc1 && (
                <Badge variant="secondary" className="text-xs">
                  ✓ Documento 1 subido
                </Badge>
              )}
            </div>
          )}
        </div>

        {/* Documento 2 */}
        <div className="space-y-2">
          <Label>Comprobante 2</Label>
          <div className="flex gap-2 flex-wrap">
            {BILL_TYPES.map((bill) => {
              const Icon = bill.icon;
              return (
                <button
                  key={bill.value}
                  onClick={() => setDoc2Type(bill.value)}
                  disabled={!hasAddress || uploading2}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm transition-colors ${
                    doc2Type === bill.value
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border hover:bg-muted"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {bill.label}
                </button>
              );
            })}
          </div>
          {doc2Type && (
            <div className="flex items-center gap-3 mt-2">
              <label className="cursor-pointer">
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  className="hidden"
                  disabled={uploading2}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleUpload(2, file, doc2Type);
                  }}
                />
                <span className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90">
                  {uploading2 ? (
                    <><Loader2 className="w-4 h-4 animate-spin" /> Subiendo...</>
                  ) : (
                    <><Upload className="w-4 h-4" /> {hasDoc2 ? "Reemplazar" : "Subir archivo"}</>
                  )}
                </span>
              </label>
              {hasDoc2 && (
                <Badge variant="secondary" className="text-xs">
                  ✓ Documento 2 subido
                </Badge>
              )}
            </div>
          )}
        </div>

        {result && !result.verified && result.results && (
          <div className="space-y-2 p-4 rounded-lg bg-destructive/10 border border-destructive/20">
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-5 h-5 text-destructive mt-0.5 flex-shrink-0" />
              <p className="text-sm text-destructive">{result.message}</p>
            </div>
            <div className="space-y-1 mt-2">
              {result.results.map((r, idx) => (
                <div key={idx} className="flex items-center gap-2 text-xs">
                  {r.address_matches_registered ? (
                    <CheckCircle2 className="w-4 h-4 text-green-600 dark:text-green-400" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                  )}
                  <span>
                    Doc {idx + 1}: {r.extracted_address || "Sin dirección"} —{" "}
                    {r.address_matches_registered ? "Coincide" : "No coincide"}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {error && (
          <div className="flex items-start gap-3 p-4 rounded-lg bg-destructive/10 border border-destructive/20">
            <AlertTriangle className="w-5 h-5 text-destructive mt-0.5 flex-shrink-0" />
            <p className="text-sm text-destructive">{error}</p>
          </div>
        )}

        <Button
          onClick={handleVerify}
          disabled={!canVerify || verifying}
          className="w-full"
        >
          {verifying ? (
            <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Verificando con IA...</>
          ) : (
            <><CheckCircle2 className="w-4 h-4 mr-2" /> Verificar comprobantes</>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}