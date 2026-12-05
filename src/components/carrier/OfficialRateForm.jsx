import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Save } from "lucide-react";

const FIELDS = [
  ["base_fare", "Base fare (first 1/8 mile)"],
  ["included_distance_miles", "Included distance (miles)"],
  ["per_additional_eighth", "Each additional 1/8 mile"],
  ["waiting_per_hour", "Waiting per hour"],
  ["extra_passenger_fee", "Extra passenger"],
  ["airport_initial_charge", "Airport initial charge"],
];

export default function OfficialRateForm() {
  const [table, setTable] = useState(null);
  const [form, setForm] = useState({});
  const [flats, setFlats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    (async () => {
      const rows = await base44.entities.OfficialRateTable.list("-created_date", 1);
      const current = rows[0] || null;
      setTable(current);
      if (current) {
        setForm(current);
        setFlats(current.flat_rates || []);
      } else {
        setForm({
          base_fare: 3.5,
          included_distance_miles: 0.125,
          per_additional_eighth: 0.3,
          waiting_per_hour: 24,
          extra_passenger_fee: 2,
          airport_initial_charge: 1.5,
        });
        setFlats([
          { zone_name: "ATL - Downtown", amount: 36 },
          { zone_name: "ATL - Midtown", amount: 38 },
          { zone_name: "ATL - Buckhead", amount: 48 },
        ]);
      }
      setLoading(false);
    })();
  }, []);

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const save = async () => {
    setSaving(true);
    setMessage("");
    const payload = {
      ...form,
      flat_rates: flats.map((f) => ({ zone_name: f.zone_name, amount: Number(f.amount) || 0 })),
      jurisdiction: "City of Atlanta",
      code_reference: "Atlanta City Code § 162-118",
      updated_by: (await base44.auth.me())?.email || "",
    };
    const saved = table
      ? await base44.entities.OfficialRateTable.update(table.id, payload)
      : await base44.entities.OfficialRateTable.create(payload);
    setTable(saved);
    setSaving(false);
    setMessage("Official taxi rate table saved. Taxi carriers are locked to these rates.");
  };

  if (loading) return <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Official Atlanta taxi rate (admin only)</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">
          Atlanta City Code § 162-118. Taxi carriers are locked to this table and cannot quote above it.
        </p>
        <div className="grid sm:grid-cols-2 gap-4">
          {FIELDS.map(([key, label]) => (
            <div key={key}>
              <Label className="text-sm mb-1 block">{label}</Label>
              <Input
                type="number"
                step="0.01"
                min="0"
                value={form[key] ?? ""}
                onChange={(e) => set(key, e.target.value)}
              />
            </div>
          ))}
        </div>

        <div>
          <Label className="text-sm block mb-2">Flat rates from ATL</Label>
          <div className="space-y-2">
            {flats.map((f, i) => (
              <div key={i} className="grid grid-cols-2 gap-2">
                <Input
                  value={f.zone_name}
                  onChange={(e) =>
                    setFlats((prev) => prev.map((x, idx) => (idx === i ? { ...x, zone_name: e.target.value } : x)))
                  }
                />
                <Input
                  type="number"
                  step="0.01"
                  min="0"
                  value={f.amount}
                  onChange={(e) =>
                    setFlats((prev) => prev.map((x, idx) => (idx === i ? { ...x, amount: e.target.value } : x)))
                  }
                />
              </div>
            ))}
          </div>
        </div>

        {message && <p className="text-sm text-green-600">{message}</p>}
        <Button onClick={save} disabled={saving} className="gap-2">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Save official table
        </Button>
      </CardContent>
    </Card>
  );
}