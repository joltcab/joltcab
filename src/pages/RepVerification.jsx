import React, { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { useToast } from "@/components/ui/use-toast";
import { createPageUrl } from "@/utils";
import {
  ArrowLeft, Upload, Check, FileCheck, Shield, ChevronRight, ChevronLeft,
  AlertCircle, Clock, IdCard, MapPin, Receipt, CreditCard, Users2
} from "lucide-react";

function FileUploadField({ label, value, onChange, accept = "image/*,.pdf" }) {
  const { toast } = useToast();
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      toast({ variant: "destructive", title: "Archivo muy grande", description: "Máximo 10MB" });
      return;
    }
    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      onChange(file_url);
      toast({ title: "Archivo subido", description: label });
    } catch (err) {
      toast({ variant: "destructive", title: "Error", description: "No se pudo subir el archivo" });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-1.5">
      <label className="text-sm font-medium text-foreground">{label} *</label>
      <div className="border-2 border-dashed border-border rounded-lg p-4 text-center hover:border-primary/50 transition-colors">
        {uploading ? (
          <div className="w-6 h-6 border-2 border-muted border-t-primary rounded-full animate-spin mx-auto" />
        ) : value ? (
          <div className="flex items-center justify-center gap-2 text-green-500">
            <Check className="w-4 h-4" />
            <span className="text-sm">Archivo subido ✓</span>
            <button onClick={() => onChange("")} className="text-xs text-red-500 ml-2 underline">Cambiar</button>
          </div>
        ) : (
          <label className="cursor-pointer block">
            <Upload className="w-6 h-6 text-muted-foreground mx-auto mb-1" />
            <span className="text-sm text-muted-foreground">Click para subir archivo</span>
            <input type="file" accept={accept} onChange={handleUpload} className="hidden" />
          </label>
        )}
      </div>
    </div>
  );
}

const steps = [
  { num: 1, label: "Identidad", icon: IdCard },
  { num: 2, label: "Domicilio", icon: MapPin },
  { num: 3, label: "Fiscal", icon: Receipt },
  { num: 4, label: "Banco", icon: CreditCard },
  { num: 5, label: "Referencias", icon: Users2 },
  { num: 6, label: "Consentimientos", icon: Shield }
];

export default function RepVerification() {
  const { toast } = useToast();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [form, setForm] = useState({
    full_name: "", government_id_type: "passport", government_id_front_url: "", government_id_back_url: "",
    government_id_number: "", proof_of_address_url: "", address: "", tax_id_type: "rfc", tax_id_number: "",
    tax_document_url: "", bank_account_holder: "", bank_routing_number: "", bank_account_number: "",
    bank_verification_url: "", reference_1_name: "", reference_1_phone: "", reference_1_email: "",
    reference_1_relationship: "", reference_2_name: "", reference_2_phone: "", reference_2_email: "",
    reference_2_relationship: "", background_check_consent: false, terms_agreement: false
  });

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const isAuth = await base44.auth.isAuthenticated();
        if (!isAuth) { base44.auth.redirectToLogin(createPageUrl("RepVerification")); return; }
        const me = await base44.auth.me();
        setUser(me);
        setForm(f => ({ ...f, full_name: me.full_name || "" }));
      } catch {
        base44.auth.redirectToLogin(createPageUrl("RepVerification"));
      } finally {
        setLoading(false);
      }
    };
    checkAuth();
  }, []);

  const { data: rep, isLoading: repLoading } = useQuery({
    queryKey: ["platformRep", user?.email],
    queryFn: async () => { const r = await base44.entities.PlatformRep.filter({ user_email: user.email }); return r?.[0] || null; },
    enabled: !!user
  });

  const { data: existingVerification } = useQuery({
    queryKey: ["repVerification", user?.email],
    queryFn: async () => { const r = await base44.entities.RepVerification.filter({ rep_email: user.email }); return r?.[0] || null; },
    enabled: !!user
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm(f => ({ ...f, [name]: type === "checkbox" ? checked : value }));
  };

  const canStep1 = form.government_id_type && form.government_id_front_url;
  const canStep2 = form.proof_of_address_url;
  const canStep3 = form.tax_id_type && form.tax_id_number;
  const canStep4 = form.bank_account_holder && form.bank_routing_number && form.bank_account_number;
  const canStep5 = form.reference_1_name && form.reference_1_phone && form.reference_2_name && form.reference_2_phone;
  const canSubmit = form.background_check_consent && form.terms_agreement;
  const stepValid = [canStep1, canStep2, canStep3, canStep4, canStep5, canSubmit][step - 1];

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const { data } = await base44.functions.invoke("submitRepVerification", form);
      if (data?.success) {
        setDone(true);
      } else {
        throw new Error(data?.error || "Error al enviar verificación");
      }
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Error",
        description: err?.response?.data?.error || err?.message || "No se pudo enviar la verificación."
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || repLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-muted border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  if (!rep) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="max-w-md w-full text-center space-y-4">
          <Shield className="w-12 h-12 text-muted-foreground mx-auto" />
          <h1 className="text-xl font-bold text-foreground">No eres representante</h1>
          <p className="text-sm text-muted-foreground">Debes registrarte como representante primero.</p>
          <button onClick={() => window.location.href = createPageUrl("BecomeRepresentative")} className="w-full bg-primary text-primary-foreground font-semibold py-3 rounded-lg hover:bg-primary/90">
            Registrarme →
          </button>
        </div>
      </div>
    );
  }

  // Already verified or under review
  if (rep.verification_status === "approved") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="max-w-md w-full text-center space-y-4">
          <div className="w-16 h-16 bg-green-500/15 rounded-full flex items-center justify-center mx-auto">
            <Check className="w-8 h-8 text-green-500" />
          </div>
          <h1 className="text-xl font-bold text-foreground">¡Verificación aprobada!</h1>
          <p className="text-sm text-muted-foreground">Ya puedes generar comisiones como representante activo.</p>
          <button onClick={() => window.location.href = createPageUrl("RepresentativeDashboard")} className="w-full bg-primary text-primary-foreground font-semibold py-3 rounded-lg hover:bg-primary/90">
            Ir a mi panel →
          </button>
        </div>
      </div>
    );
  }

  if (rep.verification_status === "pending" || rep.verification_status === "under_review") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="max-w-md w-full text-center space-y-4">
          <div className="w-16 h-16 bg-yellow-500/15 rounded-full flex items-center justify-center mx-auto">
            <Clock className="w-8 h-8 text-yellow-600 dark:text-yellow-400" />
          </div>
          <h1 className="text-xl font-bold text-foreground">Verificación en revisión</h1>
          <p className="text-sm text-muted-foreground">Tu verificación fue enviada el {rep.verification_submitted_date ? new Date(rep.verification_submitted_date).toLocaleDateString() : ""}. Un administrador está revisando tus documentos.</p>
          <button onClick={() => window.location.href = createPageUrl("RepresentativeDashboard")} className="w-full bg-primary text-primary-foreground font-semibold py-3 rounded-lg hover:bg-primary/90">
            Volver al panel →
          </button>
        </div>
      </div>
    );
  }

  if (done) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="max-w-md w-full text-center space-y-4">
          <div className="w-16 h-16 bg-green-500/15 rounded-full flex items-center justify-center mx-auto">
            <FileCheck className="w-8 h-8 text-green-500" />
          </div>
          <h1 className="text-xl font-bold text-foreground">¡Verificación enviada!</h1>
          <p className="text-sm text-muted-foreground">Hemos recibido tus documentos. Un administrador revisará tu solicitud y te notificará la decisión. Esto puede tomar de 2 a 5 días hábiles.</p>
          <div className="bg-muted/50 rounded-xl p-4 text-left text-xs space-y-1">
            <p className="text-muted-foreground">Mientras tanto:</p>
            <p className="text-foreground">• Tu código de representante es: <span className="font-mono font-bold text-primary">{rep.rep_code}</span></p>
            <p className="text-foreground">• Puedes compartirlo, pero las comisiones se activarán tras la aprobación</p>
          </div>
          <button onClick={() => window.location.href = createPageUrl("RepresentativeDashboard")} className="w-full bg-primary text-primary-foreground font-semibold py-3 rounded-lg hover:bg-primary/90">
            Ir a mi panel →
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center gap-3">
          <button onClick={() => window.location.href = createPageUrl("RepresentativeDashboard")} className="p-2 hover:bg-muted rounded-lg transition-colors">
            <ArrowLeft className="w-5 h-5 text-muted-foreground" />
          </button>
          <div>
            <h1 className="font-bold text-foreground text-sm">Verificación de Representante</h1>
            <p className="text-xs text-muted-foreground">Documentación requerida para activar tu cuenta</p>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-6 space-y-6">
        {rep.verification_status === "rejected" && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-red-700 dark:text-red-300">Tu verificación fue rechazada</p>
              <p className="text-xs text-red-600 dark:text-red-400 mt-1">{rep.verification_rejection_reason || "Revisa tus documentos y vuelve a enviar."}</p>
            </div>
          </div>
        )}

        {/* Stepper */}
        <div className="flex items-center justify-between overflow-x-auto pb-2">
          {steps.map((s, i) => {
            const Icon = s.icon;
            return (
              <React.Fragment key={s.num}>
                <div className="flex flex-col items-center gap-1 flex-shrink-0">
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                    step >= s.num ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                  }`}>
                    {step > s.num ? <Check className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
                  </div>
                  <span className={`text-[10px] ${step >= s.num ? "text-primary font-medium" : "text-muted-foreground"}`}>{s.label}</span>
                </div>
                {i < steps.length - 1 && <div className={`h-0.5 flex-1 mx-1 ${step > s.num ? "bg-primary" : "bg-muted"}`} />}
              </React.Fragment>
            );
          })}
        </div>

        {/* Step Content */}
        <div className="bg-card border border-border rounded-xl p-6 space-y-4">
          {step === 1 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <IdCard className="w-5 h-5 text-primary" />
                <h2 className="font-bold text-foreground">Identificación Oficial</h2>
              </div>
              <p className="text-sm text-muted-foreground">Sube tu identificación oficial vigente. Debe ser legible y en color.</p>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">Tipo de identificación *</label>
                <select name="government_id_type" value={form.government_id_type} onChange={handleChange} className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
                  <option value="passport">Pasaporte</option>
                  <option value="driver_license">Licencia de conducir</option>
                  <option value="national_id">Credencial de elector / ID nacional</option>
                </select>
              </div>
              <FileUploadField label="Frente de identificación" value={form.government_id_front_url} onChange={(v) => setForm(f => ({ ...f, government_id_front_url: v }))} />
              {form.government_id_type !== "passport" && (
                <FileUploadField label="Reverso de identificación" value={form.government_id_back_url} onChange={(v) => setForm(f => ({ ...f, government_id_back_url: v }))} />
              )}
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">Últimos 4 dígitos del documento</label>
                <input name="government_id_number" value={form.government_id_number} onChange={handleChange} maxLength={4} className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring" placeholder="1234" />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <MapPin className="w-5 h-5 text-primary" />
                <h2 className="font-bold text-foreground">Comprobante de Domicilio</h2>
              </div>
              <p className="text-sm text-muted-foreground">Sube un comprobante de domicilio vigente (recibo de luz, agua, gas, teléfono o estado de cuenta bancario). No mayor a 3 meses.</p>
              <FileUploadField label="Comprobante de domicilio" value={form.proof_of_address_url} onChange={(v) => setForm(f => ({ ...f, proof_of_address_url: v }))} />
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">Dirección completa</label>
                <textarea name="address" value={form.address} onChange={handleChange} rows={2} className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-none" placeholder="Calle, número, colonia, ciudad, código postal" />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Receipt className="w-5 h-5 text-primary" />
                <h2 className="font-bold text-foreground">Información Fiscal</h2>
              </div>
              <p className="text-sm text-muted-foreground">Tu información fiscal es necesaria para emitir pagos de comisiones y reportes fiscales.</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-foreground">Tipo de identificación fiscal *</label>
                  <select name="tax_id_type" value={form.tax_id_type} onChange={handleChange} className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
                    <option value="rfc">RFC (México)</option>
                    <option value="ein">EIN (EE.UU.)</option>
                    <option value="vat">VAT (Europa)</option>
                    <option value="other">Otro</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-foreground">Número de identificación fiscal *</label>
                  <input name="tax_id_number" value={form.tax_id_number} onChange={handleChange} className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring" placeholder="ABC123456789" />
                </div>
              </div>
              <FileUploadField label="Constancia fiscal (opcional)" value={form.tax_document_url} onChange={(v) => setForm(f => ({ ...f, tax_document_url: v }))} />
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-primary" />
                <h2 className="font-bold text-foreground">Información Bancaria</h2>
              </div>
              <p className="text-sm text-muted-foreground">Esta cuenta se usará para depositar tus comisiones acumuladas.</p>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">Titular de la cuenta *</label>
                <input name="bank_account_holder" value={form.bank_account_holder} onChange={handleChange} className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring" placeholder="Nombre del titular" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-foreground">Número de ruta (routing) *</label>
                  <input name="bank_routing_number" value={form.bank_routing_number} onChange={handleChange} className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring" placeholder="000000000" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-foreground">Número de cuenta *</label>
                  <input name="bank_account_number" value={form.bank_account_number} onChange={handleChange} className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring" placeholder="0000000000" />
                </div>
              </div>
              <FileUploadField label="Cheque cancelado o carta del banco (opcional)" value={form.bank_verification_url} onChange={(v) => setForm(f => ({ ...f, bank_verification_url: v }))} />
            </div>
          )}

          {step === 5 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Users2 className="w-5 h-5 text-primary" />
                <h2 className="font-bold text-foreground">Referencias Profesionales</h2>
              </div>
              <p className="text-sm text-muted-foreground">Proporciona dos referencias profesionales que puedan verificar tu trayectoria.</p>
              <div className="space-y-3">
                <p className="text-sm font-semibold text-foreground">Referencia 1</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input name="reference_1_name" value={form.reference_1_name} onChange={handleChange} className="rounded-lg border border-input bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring" placeholder="Nombre *" />
                  <input name="reference_1_phone" value={form.reference_1_phone} onChange={handleChange} className="rounded-lg border border-input bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring" placeholder="Teléfono *" />
                  <input name="reference_1_email" value={form.reference_1_email} onChange={handleChange} className="rounded-lg border border-input bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring" placeholder="Email" />
                  <input name="reference_1_relationship" value={form.reference_1_relationship} onChange={handleChange} className="rounded-lg border border-input bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring" placeholder="Relación (ej: colega, jefe)" />
                </div>
              </div>
              <div className="space-y-3 pt-2 border-t border-border">
                <p className="text-sm font-semibold text-foreground">Referencia 2</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input name="reference_2_name" value={form.reference_2_name} onChange={handleChange} className="rounded-lg border border-input bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring" placeholder="Nombre *" />
                  <input name="reference_2_phone" value={form.reference_2_phone} onChange={handleChange} className="rounded-lg border border-input bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring" placeholder="Teléfono *" />
                  <input name="reference_2_email" value={form.reference_2_email} onChange={handleChange} className="rounded-lg border border-input bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring" placeholder="Email" />
                  <input name="reference_2_relationship" value={form.reference_2_relationship} onChange={handleChange} className="rounded-lg border border-input bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring" placeholder="Relación" />
                </div>
              </div>
            </div>
          )}

          {step === 6 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-primary" />
                <h2 className="font-bold text-foreground">Consentimientos y Acuerdos</h2>
              </div>
              <label className="flex items-start gap-3 p-4 border border-border rounded-lg cursor-pointer hover:bg-muted/30 transition-colors">
                <input type="checkbox" name="background_check_consent" checked={form.background_check_consent} onChange={handleChange} className="mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-foreground">Consentimiento para verificación de antecedentes *</p>
                  <p className="text-xs text-muted-foreground mt-1">Autorizo a JoltCab a realizar una verificación de antecedentes penales y crediticios. Entiendo que esta información se usa únicamente para evaluar mi idoneidad como representante.</p>
                </div>
              </label>
              <label className="flex items-start gap-3 p-4 border border-border rounded-lg cursor-pointer hover:bg-muted/30 transition-colors">
                <input type="checkbox" name="terms_agreement" checked={form.terms_agreement} onChange={handleChange} className="mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-foreground">Aceptación de términos *</p>
                  <p className="text-xs text-muted-foreground mt-1">He leído y acepto los <a href={createPageUrl("Terms")} target="_blank" className="text-primary underline">términos y condiciones del programa de representantes</a>. Entiendo mis responsabilidades como representante, incluyendo la responsabilidad solidaria sobre los referidos indirectos, y que mi verificación puede ser revocada si se detecta información falsa o actividad fraudulenta.</p>
                </div>
              </label>
              <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-3 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-yellow-600 dark:text-yellow-400 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-yellow-700 dark:text-yellow-300">Declaro que toda la información y documentos proporcionados son verídicos. La falsificación de documentos resulta en cancelación permanente y posible acción legal.</p>
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex items-center justify-between pt-4 border-t border-border">
            <button
              onClick={() => setStep(s => Math.max(1, s - 1))}
              disabled={step === 1}
              className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground disabled:opacity-30 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" /> Atrás
            </button>
            {step < 6 ? (
              <button
                onClick={() => setStep(s => Math.min(6, s + 1))}
                disabled={!stepValid}
                className="flex items-center gap-1 bg-primary text-primary-foreground text-sm font-medium px-4 py-2 rounded-lg hover:bg-primary/90 disabled:opacity-40 transition-colors"
              >
                Siguiente <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={!stepValid || submitting}
                className="flex items-center gap-1.5 bg-primary text-primary-foreground text-sm font-semibold px-6 py-2.5 rounded-lg hover:bg-primary/90 disabled:opacity-40 transition-colors"
              >
                {submitting ? <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" /> : <Check className="w-4 h-4" />}
                {submitting ? "Enviando..." : "Enviar verificación"}
              </button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}