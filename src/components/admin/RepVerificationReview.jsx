import React, { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { useToast } from "@/components/ui/use-toast";
import { createPageUrl } from "@/utils";
import {
  ArrowLeft, Shield, Check, X, Clock, FileText, ExternalLink,
  IdCard, MapPin, Receipt, CreditCard, Users2, AlertCircle, Loader2
} from "lucide-react";

const STATUS_STYLES = {
  pending: "bg-yellow-500/10 text-yellow-700 dark:text-yellow-300 border-yellow-500/20",
  under_review: "bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/20",
  approved: "bg-green-500/10 text-green-700 dark:text-green-300 border-green-500/20",
  rejected: "bg-red-500/10 text-red-700 dark:text-red-300 border-red-500/20"
};

const STATUS_LABELS = {
  pending: "Pendiente",
  under_review: "En revisión",
  approved: "Aprobada",
  rejected: "Rechazada"
};

function DocLink({ url, label }) {
  if (!url) return null;
  const isImage = /\.(jpg|jpeg|png|webp|gif)$/i.test(url);
  return (
    <a href={url} target="_blank" rel="noopener noreferrer"
      className="flex items-center gap-2 p-2.5 border border-border rounded-lg hover:bg-muted/50 transition-colors text-sm">
      {isImage ? <FileText className="w-4 h-4 text-primary flex-shrink-0" /> : <FileText className="w-4 h-4 text-primary flex-shrink-0" />}
      <span className="text-foreground truncate flex-1">{label}</span>
      <ExternalLink className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
    </a>
  );
}

function DetailRow({ label, value }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-0.5 sm:gap-2 py-1.5 border-b border-border/50 last:border-0">
      <span className="text-xs text-muted-foreground sm:w-40 flex-shrink-0">{label}</span>
      <span className="text-sm text-foreground font-medium">{value || "—"}</span>
    </div>
  );
}

export default function RepVerificationReview() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedId, setSelectedId] = useState(null);
  const [action, setAction] = useState(null); // 'approve' | 'reject' | null
  const [rejectionReason, setRejectionReason] = useState("");
  const [notes, setNotes] = useState("");
  const [processing, setProcessing] = useState(false);

  const { data: verifications, isLoading } = useQuery({
    queryKey: ["adminRepVerifications"],
    queryFn: async () => {
      const all = await base44.entities.RepVerification.list("-submitted_date", 100);
      return all || [];
    }
  });

  const selected = verifications?.find(v => v.id === selectedId);

  const handleStartReview = async () => {
    setProcessing(true);
    try {
      const { data } = await base44.functions.invoke("reviewRepVerification", {
        verification_id: selectedId,
        action: 'start_review'
      });
      if (data?.success) {
        toast({ title: "En revisión", description: data.message });
        setSelectedId(null);
        queryClient.invalidateQueries({ queryKey: ["adminRepVerifications"] });
      } else {
        throw new Error(data?.error || "Error");
      }
    } catch (err) {
      toast({ variant: "destructive", title: "Error", description: err?.response?.data?.error || err?.message });
    } finally {
      setProcessing(false);
    }
  };

  const handleAction = async () => {
    if (action === 'reject' && !rejectionReason.trim()) {
      toast({ variant: "destructive", title: "Motivo requerido", description: "Debes escribir un motivo de rechazo." });
      return;
    }
    setProcessing(true);
    try {
      const { data } = await base44.functions.invoke("reviewRepVerification", {
        verification_id: selectedId,
        action,
        rejection_reason: rejectionReason,
        notes
      });
      if (data?.success) {
        toast({ title: action === 'approve' ? "Verificación aprobada" : "Verificación rechazada", description: data.message });
        setAction(null);
        setRejectionReason("");
        setNotes("");
        setSelectedId(null);
        queryClient.invalidateQueries({ queryKey: ["adminRepVerifications"] });
      } else {
        throw new Error(data?.error || "Error");
      }
    } catch (err) {
      toast({ variant: "destructive", title: "Error", description: err?.response?.data?.error || err?.message });
    } finally {
      setProcessing(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-6 h-6 text-primary animate-spin" />
      </div>
    );
  }

  // Detail view
  if (selected) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <button onClick={() => { setSelectedId(null); setAction(null); setRejectionReason(""); setNotes(""); }}
            className="p-2 hover:bg-muted rounded-lg transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex-1">
            <h2 className="font-bold text-foreground">{selected.full_name}</h2>
            <p className="text-xs text-muted-foreground">{selected.rep_email} · Código: {selected.rep_code}</p>
          </div>
          <span className={`text-xs font-medium px-3 py-1 rounded-full border ${STATUS_STYLES[selected.status]}`}>
            {STATUS_LABELS[selected.status]}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Documents */}
          <div className="bg-card border border-border rounded-xl p-4 space-y-3">
            <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <IdCard className="w-4 h-4 text-primary" /> Documentos
            </h3>
            <div className="space-y-2">
              <DocLink url={selected.government_id_front_url} label={`Identificación (frente) — ${selected.government_id_type}`} />
              {selected.government_id_back_url && <DocLink url={selected.government_id_back_url} label="Identificación (reverso)" />}
              <DocLink url={selected.proof_of_address_url} label="Comprobante de domicilio" />
              {selected.tax_document_url && <DocLink url={selected.tax_document_url} label="Constancia fiscal" />}
              {selected.bank_verification_url && <DocLink url={selected.bank_verification_url} label="Verificación bancaria" />}
            </div>
          </div>

          {/* Details */}
          <div className="bg-card border border-border rounded-xl p-4 space-y-1">
            <h3 className="text-sm font-semibold text-foreground flex items-center gap-2 mb-2">
              <Users2 className="w-4 h-4 text-primary" /> Información
            </h3>
            <DetailRow label="Últimos 4 ID" value={selected.government_id_number ? `••••${selected.government_id_number}` : ""} />
            <DetailRow label="Dirección" value={selected.address} />
            <DetailRow label="Tipo fiscal" value={selected.tax_id_type} />
            <DetailRow label="Número fiscal" value={selected.tax_id_number} />
            <DetailRow label="Titular banco" value={selected.bank_account_holder} />
            <DetailRow label="Routing" value={selected.bank_routing_number} />
            <DetailRow label="Cuenta" value={selected.bank_account_number ? `••••${selected.bank_account_number.slice(-4)}` : ""} />
            <DetailRow label="Enviada" value={selected.submitted_date ? new Date(selected.submitted_date).toLocaleString() : ""} />
            {selected.reviewed_date && <DetailRow label="Revisada" value={new Date(selected.reviewed_date).toLocaleString()} />}
            {selected.reviewer_email && <DetailRow label="Revisor" value={selected.reviewer_email} />}
            {selected.rejection_reason && <DetailRow label="Motivo rechazo" value={selected.rejection_reason} />}
          </div>

          {/* References */}
          <div className="bg-card border border-border rounded-xl p-4 space-y-1 lg:col-span-2">
            <h3 className="text-sm font-semibold text-foreground flex items-center gap-2 mb-2">
              <Users2 className="w-4 h-4 text-primary" /> Referencias Profesionales
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <DetailRow label="Nombre" value={selected.reference_1_name} />
                <DetailRow label="Teléfono" value={selected.reference_1_phone} />
                <DetailRow label="Email" value={selected.reference_1_email} />
                <DetailRow label="Relación" value={selected.reference_1_relationship} />
              </div>
              <div className="space-y-1">
                <DetailRow label="Nombre" value={selected.reference_2_name} />
                <DetailRow label="Teléfono" value={selected.reference_2_phone} />
                <DetailRow label="Email" value={selected.reference_2_email} />
                <DetailRow label="Relación" value={selected.reference_2_relationship} />
              </div>
            </div>
          </div>
        </div>

        {/* Action panel — only for pending/under_review/rejected */}
        {selected.status !== 'approved' && (
          <div className="bg-card border border-border rounded-xl p-4 space-y-3">
            <h3 className="text-sm font-semibold text-foreground">Decisión de verificación</h3>

            {!action && (
              <div className="flex flex-col sm:flex-row gap-2">
                {selected.status === 'pending' && (
                  <button onClick={handleStartReview} disabled={processing}
                    className="flex items-center justify-center gap-1.5 bg-blue-600 text-white text-sm font-medium px-4 py-2.5 rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors">
                    {processing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Clock className="w-4 h-4" />} Marcar en revisión
                  </button>
                )}
                <button onClick={() => setAction('approve')}
                  className="flex items-center justify-center gap-1.5 bg-green-600 text-white text-sm font-medium px-4 py-2.5 rounded-lg hover:bg-green-700 transition-colors">
                  <Check className="w-4 h-4" /> Aprobar
                </button>
                <button onClick={() => setAction('reject')}
                  className="flex items-center justify-center gap-1.5 bg-red-600 text-white text-sm font-medium px-4 py-2.5 rounded-lg hover:bg-red-700 transition-colors">
                  <X className="w-4 h-4" /> Rechazar
                </button>
              </div>
            )}

            {action && (
              <div className="space-y-3">
                {action === 'reject' && (
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-foreground">Motivo de rechazo *</label>
                    <textarea value={rejectionReason} onChange={(e) => setRejectionReason(e.target.value)} rows={2}
                      className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-none"
                      placeholder="Indica qué documentos o información debe corregir el representante..." />
                  </div>
                )}
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-foreground">Notas internas (opcional)</label>
                  <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2}
                    className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-none"
                    placeholder="Notas para el equipo interno..." />
                </div>
                <div className="flex gap-2">
                  <button onClick={handleAction} disabled={processing}
                    className={`flex items-center gap-1.5 text-white text-sm font-medium px-4 py-2.5 rounded-lg disabled:opacity-50 transition-colors ${action === 'approve' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'}`}>
                    {processing ? <Loader2 className="w-4 h-4 animate-spin" /> : (action === 'approve' ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />)}
                    Confirmar {action === 'approve' ? 'aprobación' : 'rechazo'}
                  </button>
                  <button onClick={() => { setAction(null); setRejectionReason(""); setNotes(""); }}
                    className="text-sm text-muted-foreground hover:text-foreground px-4 py-2.5 transition-colors">
                    Cancelar
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  // List view
  const pending = verifications?.filter(v => v.status === 'pending' || v.status === 'under_review') || [];
  const reviewed = verifications?.filter(v => v.status === 'approved' || v.status === 'rejected') || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Shield className="w-5 h-5 text-primary" />
        <h2 className="font-bold text-foreground">Verificaciones de Representantes</h2>
        <span className="text-xs text-muted-foreground">({verifications?.length || 0} total)</span>
      </div>

      {verifications?.length === 0 && (
        <div className="bg-card border border-border rounded-xl p-12 text-center">
          <Clock className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
          <p className="text-sm text-muted-foreground">No hay verificaciones enviadas todavía.</p>
        </div>
      )}

      {pending.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-semibold text-foreground">Pendientes de revisión ({pending.length})</p>
          {pending.map(v => (
            <button key={v.id} onClick={() => setSelectedId(v.id)}
              className="w-full flex items-center gap-3 p-4 bg-card border border-border rounded-xl hover:border-primary/50 transition-colors text-left">
              <div className="w-10 h-10 bg-yellow-500/10 rounded-full flex items-center justify-center flex-shrink-0">
                <Clock className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">{v.full_name}</p>
                <p className="text-xs text-muted-foreground truncate">{v.rep_email} · {v.submitted_date ? new Date(v.submitted_date).toLocaleDateString() : ""}</p>
              </div>
              <span className={`text-xs font-medium px-2.5 py-1 rounded-full border ${STATUS_STYLES[v.status]} flex-shrink-0`}>
                {STATUS_LABELS[v.status]}
              </span>
            </button>
          ))}
        </div>
      )}

      {reviewed.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-semibold text-foreground">Revisadas ({reviewed.length})</p>
          {reviewed.map(v => (
            <button key={v.id} onClick={() => setSelectedId(v.id)}
              className="w-full flex items-center gap-3 p-4 bg-card border border-border rounded-xl hover:border-primary/50 transition-colors text-left">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${v.status === 'approved' ? 'bg-green-500/10' : 'bg-red-500/10'}`}>
                {v.status === 'approved'
                  ? <Check className="w-5 h-5 text-green-600 dark:text-green-400" />
                  : <X className="w-5 h-5 text-red-600 dark:text-red-400" />}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">{v.full_name}</p>
                <p className="text-xs text-muted-foreground truncate">{v.rep_email} · {v.reviewed_date ? new Date(v.reviewed_date).toLocaleDateString() : ""}</p>
              </div>
              <span className={`text-xs font-medium px-2.5 py-1 rounded-full border ${STATUS_STYLES[v.status]} flex-shrink-0`}>
                {STATUS_LABELS[v.status]}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}