import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { base44 } from "@/api/base44Client";
import { Loader2, Send, UserPlus, CheckCircle } from "lucide-react";

const senderStyle = {
  agent: "bg-primary/10 text-foreground ml-auto",
  bot: "bg-muted text-foreground",
  system: "bg-muted text-muted-foreground text-xs",
  contact: "bg-card border text-foreground",
};

export default function ConversationThread({ conversation, me, onChanged }) {
  const [messages, setMessages] = useState([]);
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    base44.entities.ConversationMessage.filter(
      { conversation_id: conversation.id },
      "created_date",
      200
    )
      .then(setMessages)
      .catch(() => setMessages([]))
      .finally(() => setLoading(false));
  }, [conversation.id]);

  const send = async () => {
    if (!body.trim()) return;
    setSending(true);
    try {
      const created = await base44.entities.ConversationMessage.create({
        conversation_id: conversation.id,
        sender_type: "agent",
        sender_name: me?.full_name || me?.email,
        body: body.trim(),
        channel: conversation.channel,
      });
      setMessages([...messages, created]);
      setBody("");
      const updated = await base44.entities.Conversation.update(conversation.id, {
        status: "waiting",
        last_message_at: new Date().toISOString(),
        last_message_preview: body.trim().slice(0, 120),
        unread_count: 0,
      });
      onChanged?.(updated);
    } finally {
      setSending(false);
    }
  };

  const assignToMe = async () => {
    const updated = await base44.entities.Conversation.update(conversation.id, {
      assigned_to: me?.email,
      assigned_to_name: me?.full_name || me?.email,
      status: conversation.status === "new" ? "open" : conversation.status,
    });
    onChanged?.(updated);
  };

  const resolve = async () => {
    const updated = await base44.entities.Conversation.update(conversation.id, { status: "resolved" });
    onChanged?.(updated);
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between gap-2 border-b p-3">
        <div className="min-w-0">
          <p className="font-semibold text-foreground truncate">
            {conversation.contact_name || conversation.contact_email}
          </p>
          <p className="text-xs text-muted-foreground truncate">
            {conversation.subject || "Sin asunto"}
            {conversation.assigned_to ? ` · Asignada a ${conversation.assigned_to_name || conversation.assigned_to}` : " · Sin asignar"}
          </p>
        </div>
        <div className="flex gap-2 shrink-0">
          {conversation.assigned_to !== me?.email && (
            <Button size="sm" variant="outline" className="gap-1" onClick={assignToMe}>
              <UserPlus className="w-4 h-4" /> Tomar
            </Button>
          )}
          {conversation.status !== "resolved" && (
            <Button size="sm" variant="outline" className="gap-1" onClick={resolve}>
              <CheckCircle className="w-4 h-4" /> Resolver
            </Button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2 max-h-[420px]">
        {loading ? (
          <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
        ) : messages.length === 0 ? (
          <p className="text-sm text-muted-foreground">Aún no hay mensajes.</p>
        ) : (
          messages.map((m) => (
            <div
              key={m.id}
              className={`max-w-[85%] rounded-lg px-3 py-2 text-sm ${senderStyle[m.sender_type] || ""}`}
            >
              {m.sender_type !== "system" && (
                <p className="text-[10px] uppercase tracking-wide text-muted-foreground mb-0.5">
                  {m.sender_name || m.sender_type}
                </p>
              )}
              <p className="whitespace-pre-wrap">{m.body}</p>
            </div>
          ))
        )}
      </div>

      {conversation.status === "resolved" ? (
        <div className="border-t p-3">
          <Badge variant="secondary">Conversación resuelta</Badge>
        </div>
      ) : (
        <div className="border-t p-3 space-y-2">
          <Textarea
            placeholder="Responder al contacto…"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={2}
          />
          <Button size="sm" className="gap-2" onClick={send} disabled={sending || !body.trim()}>
            {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            Enviar
          </Button>
        </div>
      )}
    </div>
  );
}