import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Loader2, Plus } from "lucide-react";

export default function CarrierVehicles({ carrier }) {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ make: "", model: "", passing_year: "", plate_no: "", vin: "" });

  const load = async () => {
    const rows = await base44.entities.Vehicle.filter({ carrier_id: carrier.id }, "-created_date", 200);
    setVehicles(rows);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, [carrier.id]);

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleAdd = async () => {
    setError("");
    if (!form.make || !form.model || !form.plate_no) {
      setError("Make, model and plate are required.");
      return;
    }
    setSaving(true);
    try {
      await base44.entities.Vehicle.create({
        ...form,
        name: `${form.make} ${form.model}`,
        carrier_id: carrier.id,
        carrier_owner_email: carrier.owner_email,
        is_active: true,
        has_expired_documents: false,
      });
      setForm({ make: "", model: "", passing_year: "", plate_no: "", vin: "" });
      await load();
    } catch (e) {
      setError("Could not add the vehicle.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Vehicles</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        {loading ? (
          <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
        ) : vehicles.length === 0 ? (
          <p className="text-sm text-muted-foreground">No vehicles registered yet.</p>
        ) : (
          <div className="divide-y rounded-lg border">
            {vehicles.map((v) => (
              <div key={v.id} className="px-4 py-3 flex items-center justify-between gap-2 text-sm">
                <div>
                  <p className="font-semibold">
                    {v.make} {v.model} {v.passing_year ? `(${v.passing_year})` : ""}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Plate {v.plate_no}
                    {v.vin ? ` · VIN ${v.vin}` : ""}
                  </p>
                </div>
                <Badge className={v.is_active ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}>
                  {v.is_active ? "Active" : "Suspended"}
                </Badge>
              </div>
            ))}
          </div>
        )}

        <div className="pt-4 border-t space-y-3">
          <Label className="text-base font-semibold">Add a vehicle</Label>
          <div className="grid sm:grid-cols-2 gap-3">
            <Input placeholder="Make" value={form.make} onChange={(e) => set("make", e.target.value)} />
            <Input placeholder="Model" value={form.model} onChange={(e) => set("model", e.target.value)} />
            <Input placeholder="Year" value={form.passing_year} onChange={(e) => set("passing_year", e.target.value)} />
            <Input placeholder="Plate" value={form.plate_no} onChange={(e) => set("plate_no", e.target.value)} />
            <Input
              placeholder="VIN (last 6 or full)"
              value={form.vin}
              onChange={(e) => set("vin", e.target.value)}
              className="sm:col-span-2"
            />
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <Button onClick={handleAdd} disabled={saving} className="gap-2">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            Add vehicle
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}