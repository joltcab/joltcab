import React from "react";
import { Badge } from "@/components/ui/badge";
import { Building2, Car, User, Sparkles } from "lucide-react";

const typeIcon = {
  carrier: Building2,
  driver: Car,
  passenger: User,
  lead: Sparkles,
};

const statusStyle = {
  active: "bg-green-500/10 text-green-700 dark:text-green-400 border-green-500/30",
  incomplete: "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30",
  lead: "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/30",
  inactive: "bg-muted text-muted-foreground border-border",
};

export default function ContactList({ contacts, selectedId, onSelect }) {
  if (contacts.length === 0) {
    return <p className="p-4 text-sm text-muted-foreground">No hay contactos con ese filtro.</p>;
  }

  return (
    <div className="divide-y">
      {contacts.map((c) => {
        const Icon = typeIcon[c.contact_type] || Sparkles;
        return (
          <button
            key={c.id}
            onClick={() => onSelect(c)}
            className={`w-full text-left px-4 py-3 hover:bg-muted/50 transition-colors ${
              selectedId === c.id ? "bg-muted" : ""
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Icon className="w-4 h-4 text-muted-foreground shrink-0" />
                <span className="font-medium text-sm text-foreground truncate">
                  {c.full_name || c.company_name || c.email}
                </span>
              </div>
              <Badge variant="outline" className={statusStyle[c.status] || ""}>
                {c.status}
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground truncate mt-0.5">{c.email}</p>
            {Array.isArray(c.tags) && c.tags.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-1.5">
                {c.tags.slice(0, 3).map((t) => (
                  <span
                    key={t}
                    className="text-[10px] px-1.5 py-0.5 rounded bg-primary/10 text-primary"
                  >
                    {t}
                  </span>
                ))}
              </div>
            )}
          </button>
        );
      })}
    </div>
  );
}