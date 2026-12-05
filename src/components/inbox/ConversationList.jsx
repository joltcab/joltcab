import React from "react";
import { Badge } from "@/components/ui/badge";

const statusStyle = {
  new: "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/30",
  open: "bg-green-500/10 text-green-700 dark:text-green-400 border-green-500/30",
  waiting: "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30",
  resolved: "bg-muted text-muted-foreground border-border",
};

const statusLabel = {
  new: "Nueva",
  open: "En atención",
  waiting: "Esperando respuesta",
  resolved: "Resuelta",
};

export default function ConversationList({ conversations, selectedId, onSelect, currentEmail }) {
  if (conversations.length === 0) {
    return <p className="p-4 text-sm text-muted-foreground">No hay conversaciones con ese filtro.</p>;
  }

  return (
    <div className="divide-y">
      {conversations.map((c) => {
        const mine = c.assigned_to && c.assigned_to === currentEmail;
        const other = c.assigned_to && !mine;
        return (
          <button
            key={c.id}
            onClick={() => onSelect(c)}
            className={`w-full text-left px-4 py-3 hover:bg-muted/50 transition-colors ${
              selectedId === c.id ? "bg-muted" : ""
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-medium text-sm text-foreground truncate">
                {c.contact_name || c.contact_email || "Contacto"}
              </span>
              <Badge variant="outline" className={statusStyle[c.status] || ""}>
                {statusLabel[c.status] || c.status}
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground truncate mt-0.5">
              {c.last_message_preview || c.subject || "Sin mensajes"}
            </p>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-[10px] uppercase tracking-wide text-muted-foreground">
                {c.channel === "web_chat" ? "Chat web" : c.channel}
              </span>
              {other && (
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-700 dark:text-amber-400">
                  En atención por {c.assigned_to_name || c.assigned_to}
                </span>
              )}
              {mine && (
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-primary/10 text-primary">
                  Asignada a mí
                </span>
              )}
            </div>
          </button>
        );
      })}
    </div>
  );
}