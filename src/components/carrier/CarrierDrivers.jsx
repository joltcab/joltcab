import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Plus } from "lucide-react";

const statusColor = {
  active: "bg-green-100 text-green-800",
  pending: "bg-yellow-100 text-yellow-800",
  suspended: "bg-red-100 text-red-800",
};

const checkLabel = {
  not_started: "Check not started",
  pending: "Check pending",
  clear: "Check cleared",
  consider: "Check under review",
  suspended: "Check suspended",
};

export default function CarrierDrivers({ carrier }) {
  const [roster, setRoster] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    driver_email: "",
    driver_name: "",
    phone: "",
    license_number: "",
    endorsement_type: "dds_for_hire",
    endorsement_expiry: "",
    endorsement_file: "",
  });

  const load = async () => {
    const rows = await base44.entities.CarrierDriver.filter(
      { carrier_id: carrier.id },
      "-created_date",
      200
    );
    setRoster(rows);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, [carrier.id]);

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const upload = async (file) => {
    if (!file) return;
    setUploading(true);
    try {
      const res = await base44.integrations.Core.UploadPrivateFile({ file });
      set("endorsement_file", res.file_uri);
    } finally {
      setUploading(false);
    }
  };

  const handleAdd = async () => {
    setError("");
    if (!form.driver_email) {
      setError("Driver email is required.");
      return;
    }
    setSaving(true);
    try {
      await base44.entities.CarrierDriver.create({
        ...form,
        carrier_id: carrier.id,
        carrier_name: carrier.company_name,
        carrier_owner_email: carrier.owner_email,
        status: "pending",
        background_check_status: "not_started",
      });
      setForm({
        driver_email: "",
        driver_name: "",
        phone: "",
        license_number: "",
        endorsement_type: "dds_for_hire",
        endorsement_expiry: "",
        endorsement_file: "",
      });
      await load();
    } catch (e) {
      setError("Could not add the driver.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Drivers</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        {loading ? (
          <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
        ) : roster.length === 0 ? (
          <p className="text-sm text-muted-foreground">No drivers on your roster yet.</p>
        ) : (
          <div className="divide-y rounded-lg border">
            {roster.map((d) => (
              <div key={d.id} className="px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-sm">
                <div>
                  <p className="font-semibold">{d.driver_name || d.driver_email}</p>
                  <p className="text-xs text-muted-foreground">
                    {d.driver_email} · {d.endorsement_type === "dds_for_hire" ? "DDS for-hire" : "Private background check"}
                    {d.endorsement_expiry ? ` · expires ${d.endorsement_expiry}` : ""}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className={statusColor[d.status] || "bg-slate-100 text-slate-800"}>{d.status}</Badge>
                  <Badge variant="outline">{checkLabel[d.background_check_status] || d.background_check_status}</Badge>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="pt-4 border-t space-y-3">
          <Label className="text-base font-semibold">Add a driver</Label>
          <div className="grid sm:grid-cols-2 gap-3">
            <Input placeholder="Driver email" value={form.driver_email} onChange={(e) => set("driver_email", e.target.value)} />
            <Input placeholder="Full name" value={form.driver_name} onChange={(e) => set("driver_name", e.target.value)} />
            <Input placeholder="Phone" value={form.phone} onChange={(e) => set("phone", e.target.value)} />
            <Input placeholder="License number" value={form.license_number} onChange={(e) => set("license_number", e.target.value)} />
            <Select value={form.endorsement_type} onValueChange={(v) => set("endorsement_type", v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="dds_for_hire">DDS for-hire endorsement</SelectItem>
                <SelectItem value="private_background_check">Private background check</SelectItem>
              </SelectContent>
            </Select>
            <Input type="date" value={form.endorsement_expiry} onChange={(e) => set("endorsement_expiry", e.target.value)} />
            <div className="sm:col-span-2 flex items-center gap-2">
              <Input type="file" accept="image/*,application/pdf" onChange={(e) => upload(e.target.files?.[0])} />
              {uploading && <Loader2 className="w-4 h-4 animate-spin" />}
            </div>
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <Button onClick={handleAdd} disabled={saving} className="gap-2">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            Add driver
          </Button>
          <p className="text-xs text-muted-foreground">
            Upload the driver's for-hire endorsement here. A JoltCab admin reviews and approves the background
            check, and the driver cannot go online until it is approved.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}