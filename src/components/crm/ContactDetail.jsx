import React, { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { base44 } from "@/api/base44Client";
import { Loader2, MessageSquare, StickyNote, Save } from "lucide-react";

const STATUSES = ["lead", "incomplete", "active", "inactive"];

export default function ContactDetail({ contact, customFields, onSaved, onOpenConversation }) {
  const [notes, setNotes] = useState([]);
  const [noteBody, setNoteBody] = useState("");
  const [values, setValues] = useState({});
  const [saving, setSaving] = useState(false);
  const [savingNote, setSavingNote] = useState(false);
  const [me, setMe] = useState(null);

  useEffect(() => {
    setValues(contact.custom_fields || {});
    base44.auth.me().then(setMe).catch(() => setMe(null));
    base44.entities.CrmNote.filter({ contact_id: contact.id }, "-created_date", 100)
      .then((rows) => setNotes(rows))
      .catch(() => setNotes([]));
  }, [contact.id]);

  const saveContact = async (patch) => {
    setSaving(true);
    try {
      const updated = await base44.entities.CrmContact.update(contact.id, patch);
      onSaved?.(updated);
    } finally {
      setSaving(false);
    }
  };

  const addNote = async () => {
    if (!noteBody.trim()) return;
    setSavingNote(true);
    try {
      const created = await base44.entities.CrmNote.create({
        contact_id: contact.id,
        author_email: me?.email,
        author_name: me?.full_name || me?.email,
        body: noteBody.trim(),
      });
      setNotes([created, ...notes]);
      setNoteBody("");
    } finally {
      setSavingNote(false);
    }
  };

  const applicable = customFields.filter(
    (f) => f.active !== false && (f.applies_to === "all" || f.applies_to === contact.contact_type)
  );

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">
            {contact.full_name || contact.company_name || contact.email}
          </CardTitle>
          <Button size="sm" variant="outline" className="gap-2" onClick={() => onOpenConversation(contact)}>
            <MessageSquare className="w-4 h-4" />
            Abrir conversación
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-3 text-sm">
            <div>
              <p className="text-muted-foreground text-xs">Email</p>
              <p className="font-medium text-foreground">{contact.email}</p>
            </div>
            <div>
              <p className="text-muted-foreground text-xs">Teléfono</p>
              <p className="font-medium text-foreground">{contact.phone || "—"}</p>
            </div>
            <div>
              <p className="text-muted-foreground text-xs">Tipo</p>
              <p className="font-medium text-foreground capitalize">{contact.contact_type}</p>
            </div>
            <div>
              <p className="text-muted-foreground text-xs">Origen</p>
              <p className="font-medium text-foreground">{contact.source}</p>
            </div>
          </div>

          {Array.isArray(contact.tags) && contact.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {contact.tags.map((t) => (
                <Badge key={t} variant="secondary">{t}</Badge>
              ))}
            </div>
          )}

          <div className="grid sm:grid-cols-2 gap-3 items-end">
            <div>
              <Label className="text-xs">Estado</Label>
              <Select value={contact.status} onValueChange={(v) => saveContact({ status: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {STATUSES.map((s) => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center justify-between rounded-lg border px-3 py-2">
              <div>
                <p className="text-sm font-medium text-foreground">Opt-in de campañas</p>
                <p className="text-xs text-muted-foreground">Si lo apagas, no recibe campañas</p>
              </div>
              <Switch
                checked={contact.opted_in !== false}
                onCheckedChange={(v) =>
                  saveContact({ opted_in: v, opted_out_at: v ? null : new Date().toISOString() })
                }
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Campos personalizados</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {applicable.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Aún no hay campos personalizados para este tipo de contacto.
            </p>
          ) : (
            <>
              <div className="grid sm:grid-cols-2 gap-3">
                {applicable.map((f) => (
                  <div key={f.id}>
                    <Label className="text-xs">{f.label}</Label>
                    <Input
                      type={f.field_type === "number" ? "number" : f.field_type === "date" ? "date" : "text"}
                      value={values[f.key] ?? ""}
                      onChange={(e) => setValues({ ...values, [f.key]: e.target.value })}
                    />
                  </div>
                ))}
              </div>
              <Button
                size="sm"
                className="gap-2"
                disabled={saving}
                onClick={() => saveContact({ custom_fields: values })}
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                Guardar campos
              </Button>
            </>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <StickyNote className="w-4 h-4" /> Notas internas
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Textarea
            placeholder="Nota visible solo para el equipo"
            value={noteBody}
            onChange={(e) => setNoteBody(e.target.value)}
            rows={2}
          />
          <Button size="sm" onClick={addNote} disabled={savingNote || !noteBody.trim()}>
            {savingNote ? <Loader2 className="w-4 h-4 animate-spin" /> : "Agregar nota"}
          </Button>
          <div className="space-y-2">
            {notes.map((n) => (
              <div key={n.id} className="rounded-lg border p-3">
                <p className="text-sm text-foreground whitespace-pre-wrap">{n.body}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {n.author_name || n.author_email} · {new Date(n.created_date).toLocaleString()}
                </p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}