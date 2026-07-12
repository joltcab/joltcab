import React, { useState } from "react";
import { Share2, Copy, Check } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { createPageUrl } from "@/utils";

export default function ShareSection({ repCode }) {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);
  const shareUrl = `${window.location.origin}${createPageUrl("TenantSignup")}?rep_code=${repCode}`;

  const copy = (text, label) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast({ title: "Copiado", description: label });
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-card border border-border rounded-xl p-5 space-y-4">
      <div className="flex items-center gap-2">
        <Share2 className="w-5 h-5 text-primary" />
        <h3 className="font-bold text-foreground">Comparte tu código</h3>
      </div>
      <div className="space-y-2">
        <label className="text-xs text-muted-foreground">Tu código de representante</label>
        <div className="flex items-center gap-2">
          <div className="flex-1 bg-muted rounded-lg px-4 py-2.5 text-center font-bold text-primary text-lg">
            {repCode}
          </div>
          <button
            onClick={() => copy(repCode, "Código copiado")}
            className="p-2.5 bg-muted rounded-lg hover:bg-muted/80 transition-colors"
          >
            {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4 text-muted-foreground" />}
          </button>
        </div>
      </div>
      <div className="space-y-2">
        <label className="text-xs text-muted-foreground">Enlace de registro</label>
        <div className="flex items-center gap-2">
          <input
            readOnly
            value={shareUrl}
            className="flex-1 bg-muted rounded-lg px-3 py-2.5 text-xs text-muted-foreground border border-border truncate"
          />
          <button
            onClick={() => copy(shareUrl, "Enlace copiado")}
            className="px-3 py-2.5 bg-primary text-primary-foreground text-xs font-medium rounded-lg hover:bg-primary/90 transition-colors whitespace-nowrap"
          >
            Copiar
          </button>
        </div>
      </div>
    </div>
  );
}