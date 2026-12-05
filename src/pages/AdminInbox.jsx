import React, { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { base44 } from "@/api/base44Client";
import { Loader2, Inbox } from "lucide-react";
import ConversationList from "@/components/inbox/ConversationList";
import ConversationThread from "@/components/inbox/ConversationThread";

const FILTERS = [
  { id: "all", label: "Todas" },
  { id: "new", label: "Nuevas" },
  { id: "open", label: "En atención" },
  { id: "waiting", label: "Esperando" },
  { id: "resolved", label: "Resueltas" },
];

export default function AdminInbox() {
  const [me, setMe] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [selected, setSelected] = useState(null);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  const load = async () => {
    const rows = await base44.entities.Conversation.filter({}, "-created_date", 200).catch(() => []);
    setConversations(rows);
    setLoading(false);
    return rows;
  };

  useEffect(() => {
    base44.auth.me().then(setMe).catch(() => setMe(null));
    const targetId = new URLSearchParams(window.location.search).get("conversation");
    load().then((rows) => {
      if (targetId) setSelected(rows.find((c) => c.id === targetId) || null);
    });
  }, []);

  const visible = useMemo(
    () => (filter === "all" ? conversations : conversations.filter((c) => c.status === filter)),
    [conversations, filter]
  );

  const onChanged = (updated) => {
    setSelected(updated);
    setConversations((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
  };

  if (me && me.role !== "admin") {
    return <p className="text-sm text-muted-foreground">Necesitas rol de administrador para ver la bandeja.</p>;
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
          <Inbox className="w-6 h-6" /> Bandeja compartida
        </h2>
        <p className="text-sm text-muted-foreground">
          Pasajeros, carriers y conductores en una sola bandeja, con asignación por persona del equipo.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <Button
            key={f.id}
            size="sm"
            variant={filter === f.id ? "default" : "outline"}
            onClick={() => setFilter(f.id)}
          >
            {f.label}
          </Button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[340px_1fr] gap-4">
        <Card className="overflow-hidden">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Conversaciones ({visible.length})</CardTitle>
          </CardHeader>
          <CardContent className="p-0 max-h-[560px] overflow-y-auto">
            {loading ? (
              <div className="p-4"><Loader2 className="w-5 h-5 animate-spin text-muted-foreground" /></div>
            ) : (
              <ConversationList
                conversations={visible}
                selectedId={selected?.id}
                onSelect={setSelected}
                currentEmail={me?.email}
              />
            )}
          </CardContent>
        </Card>

        <Card className="overflow-hidden">
          <CardContent className="p-0">
            {selected ? (
              <ConversationThread conversation={selected} me={me} onChanged={onChanged} />
            ) : (
              <div className="p-6 text-sm text-muted-foreground">
                Selecciona una conversación para ver el historial y responder.
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}