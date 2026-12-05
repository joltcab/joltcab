import React, { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { base44 } from "@/api/base44Client";
import { Loader2, Plus, RefreshCw, Users } from "lucide-react";
import ContactList from "@/components/crm/ContactList";
import ContactDetail from "@/components/crm/ContactDetail";
import CustomFieldDialog from "@/components/crm/CustomFieldDialog";

export default function AdminCrm() {
  const [me, setMe] = useState(null);
  const [contacts, setContacts] = useState([]);
  const [fields, setFields] = useState([]);
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState("");
  const [type, setType] = useState("all");
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showFieldDialog, setShowFieldDialog] = useState(false);

  const load = async () => {
    const [rows, customFields] = await Promise.all([
      base44.entities.CrmContact.filter({}, "-created_date", 200).catch(() => []),
      base44.entities.CustomField.filter({ active: true }, "-created_date", 100).catch(() => []),
    ]);
    setContacts(rows);
    setFields(customFields);
    setLoading(false);
  };

  useEffect(() => {
    base44.auth.me().then(setMe).catch(() => setMe(null));
    load();
  }, []);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return contacts.filter((c) => {
      if (type !== "all" && c.contact_type !== type) return false;
      if (status !== "all" && c.status !== status) return false;
      if (!term) return true;
      return [c.full_name, c.company_name, c.email, c.phone]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(term));
    });
  }, [contacts, search, type, status]);

  const refreshTags = async () => {
    setRefreshing(true);
    try {
      await base44.functions.invoke("crmRefreshTags", {});
      await load();
    } finally {
      setRefreshing(false);
    }
  };

  const openConversation = async (contact) => {
    const existing = await base44.entities.Conversation.filter(
      { contact_id: contact.id },
      "-created_date",
      1
    );
    let conversation = existing[0];
    if (!conversation) {
      conversation = await base44.entities.Conversation.create({
        contact_id: contact.id,
        contact_name: contact.full_name || contact.company_name || contact.email,
        contact_email: contact.email,
        contact_type: contact.contact_type,
        channel: "web_chat",
        subject: "Conversación abierta por el equipo",
        status: "new",
        last_message_at: new Date().toISOString(),
        last_message_preview: "",
      });
      await base44.entities.ConversationMessage.create({
        conversation_id: conversation.id,
        sender_type: "system",
        body: "Conversación abierta por el equipo desde el CRM.",
        channel: "web_chat",
      });
    }
    window.location.href = `/AdminInbox?conversation=${conversation.id}`;
  };

  if (me && me.role !== "admin") {
    return <p className="text-sm text-muted-foreground">Necesitas rol de administrador para ver el CRM.</p>;
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <Users className="w-6 h-6" /> CRM
          </h2>
          <p className="text-sm text-muted-foreground">
            Una ficha por contacto con historial, etiquetas y notas internas.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="gap-2" onClick={refreshTags} disabled={refreshing}>
            {refreshing ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
            Recalcular etiquetas
          </Button>
          <Button className="gap-2" onClick={() => setShowFieldDialog(true)}>
            <Plus className="w-4 h-4" /> Nuevo campo
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[340px_1fr] gap-4">
        <Card className="overflow-hidden">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Contactos ({filtered.length})</CardTitle>
            <div className="grid gap-2 pt-2">
              <Input
                placeholder="Buscar por nombre, email o teléfono"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <div className="grid grid-cols-2 gap-2">
                <Select value={type} onValueChange={setType}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos los tipos</SelectItem>
                    <SelectItem value="carrier">Carriers</SelectItem>
                    <SelectItem value="driver">Conductores</SelectItem>
                    <SelectItem value="passenger">Pasajeros</SelectItem>
                    <SelectItem value="lead">Leads</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={status} onValueChange={setStatus}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos los estados</SelectItem>
                    <SelectItem value="lead">Lead</SelectItem>
                    <SelectItem value="incomplete">Registro incompleto</SelectItem>
                    <SelectItem value="active">Activo</SelectItem>
                    <SelectItem value="inactive">Inactivo</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0 max-h-[560px] overflow-y-auto">
            {loading ? (
              <div className="p-4"><Loader2 className="w-5 h-5 animate-spin text-muted-foreground" /></div>
            ) : (
              <ContactList contacts={filtered} selectedId={selected?.id} onSelect={setSelected} />
            )}
          </CardContent>
        </Card>

        <div>
          {selected ? (
            <ContactDetail
              contact={selected}
              customFields={fields}
              onSaved={(updated) => {
                setSelected(updated);
                setContacts((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
              }}
              onOpenConversation={openConversation}
            />
          ) : (
            <Card>
              <CardContent className="p-6 text-sm text-muted-foreground">
                Selecciona un contacto para ver su ficha completa.
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <CustomFieldDialog
        open={showFieldDialog}
        onClose={() => setShowFieldDialog(false)}
        onCreated={(field) => setFields((prev) => [...prev, field])}
      />
    </div>
  );
}