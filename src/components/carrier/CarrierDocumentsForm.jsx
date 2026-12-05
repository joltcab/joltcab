import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Loader2, Save, Upload } from "lucide-react";

function daysLeft(dateStr) {
  if (!dateStr) return null;
  return Math.ceil((new Date(dateStr).getTime() - Date.now()) / 86400000);
}

function ExpiryBadge({ date }) {
  const days = daysLeft(date);
  if (days === null) return <Badge variant="outline">No expiry set</Badge>;
  if (days < 0) return <Badge className="bg-red-100 text-red-800">Expired</Badge>;
  if (days <= 30) return <Badge className="bg-yellow-100 text-yellow-800">{days} days left</Badge>;
  return <Badge className="bg-green-100 text-green-800">Valid ({days} days)</Badge>;
}

export default function CarrierDocumentsForm({ carrier, onSaved }) {
  const [form, setForm] = useState({
    insurance_carrier: carrier.insurance_carrier || "",
    insurance_policy_number: carrier.insurance_policy_number || "",
    insurance_expiry: carrier.insurance_expiry || "",
    insurance_file: carrier.insurance_file || "",
    dps_certificate_number: carrier.dps_certificate_number || "",
    dps_certificate_expiry: carrier.dps_certificate_expiry || "",
    dps_certificate_file: carrier.dps_certificate_file || "",
  });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const upload = async (key, file) => {
    if (!file) return;
    setUploading(key);
    setError("");
    try {
      const res = await base44.integrations.Core.UploadPrivateFile({ file });
      set(key, res.file_uri);
    } catch (e) {
      setError("Upload failed. Try again.");
    } finally {
      setUploading("");
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const updated = await base44.entities.Carrier.update(carrier.id, form);
      setMessage("Documents saved. The system will monitor the expiry dates.");
      onSaved?.(updated);
    } catch (e) {
      setError("Could not save the documents.");
    } finally {
      setSaving(false);
    }
  };

  const view = async (fileUri) => {
    const res = await base44.integrations.Core.CreateFileSignedUrl({ file_uri: fileUri });
    window.open(res.signed_url, "_blank");
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Carrier documents</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <Label className="text-base font-semibold">Certificate of insurance</Label>
            <ExpiryBadge date={form.insurance_expiry} />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <Label className="text-sm mb-1 block">Insurance company</Label>
              <Input value={form.insurance_carrier} onChange={(e) => set("insurance_carrier", e.target.value)} />
            </div>
            <div>
              <Label className="text-sm mb-1 block">Policy number</Label>
              <Input
                value={form.insurance_policy_number}
                onChange={(e) => set("insurance_policy_number", e.target.value)}
              />
            </div>
            <div>
              <Label className="text-sm mb-1 block">Expiry date</Label>
              <Input type="date" value={form.insurance_expiry} onChange={(e) => set("insurance_expiry", e.target.value)} />
            </div>
            <div>
              <Label className="text-sm mb-1 block">Certificate file</Label>
              <div className="flex items-center gap-2">
                <Input
                  type="file"
                  accept="image/*,application/pdf"
                  onChange={(e) => upload("insurance_file", e.target.files?.[0])}
                />
                {uploading === "insurance_file" && <Loader2 className="w-4 h-4 animate-spin" />}
              </div>
              {form.insurance_file && (
                <button type="button" onClick={() => view(form.insurance_file)} className="text-xs text-brand underline mt-1">
                  View uploaded file
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-4 pt-4 border-t">
          <div className="flex items-center justify-between">
            <Label className="text-base font-semibold">DPS certificate / registration</Label>
            <ExpiryBadge date={form.dps_certificate_expiry} />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <Label className="text-sm mb-1 block">Certificate number</Label>
              <Input
                value={form.dps_certificate_number}
                onChange={(e) => set("dps_certificate_number", e.target.value)}
              />
            </div>
            <div>
              <Label className="text-sm mb-1 block">Expiry date</Label>
              <Input
                type="date"
                value={form.dps_certificate_expiry}
                onChange={(e) => set("dps_certificate_expiry", e.target.value)}
              />
            </div>
            <div className="sm:col-span-2">
              <Label className="text-sm mb-1 block">Certificate file</Label>
              <div className="flex items-center gap-2">
                <Input
                  type="file"
                  accept="image/*,application/pdf"
                  onChange={(e) => upload("dps_certificate_file", e.target.files?.[0])}
                />
                {uploading === "dps_certificate_file" && <Loader2 className="w-4 h-4 animate-spin" />}
              </div>
              {form.dps_certificate_file && (
                <button
                  type="button"
                  onClick={() => view(form.dps_certificate_file)}
                  className="text-xs text-brand underline mt-1"
                >
                  View uploaded file
                </button>
              )}
            </div>
          </div>
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}
        {message && <p className="text-sm text-green-600">{message}</p>}

        <Button onClick={handleSave} disabled={saving || Boolean(uploading)} className="gap-2">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Save documents
        </Button>
        <p className="text-xs text-muted-foreground flex items-center gap-1">
          <Upload className="w-3 h-3" /> Files are stored privately. If a document expires, the carrier and its
          drivers are suspended from trips until it is renewed.
        </p>
      </CardContent>
    </Card>
  );
}