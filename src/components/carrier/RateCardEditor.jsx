import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Lock, Loader2, Save } from "lucide-react";

const TAXI_ROWS = [
  ["Base fare (first 1/8 mile)", "base_fare"],
  ["Each additional 1/8 mile", "per_additional_eighth"],
  ["Waiting per hour", "waiting_per_hour"],
  ["Extra passenger", "extra_passenger_fee"],
  ["Airport initial charge", "airport_initial_charge"],
];

const LIMO_FIELDS = [
  ["base_fare", "Base fare"],
  ["per_mile", "Per mile"],
  ["per_minute", "Per minute"],
  ["waiting_per_hour", "Waiting per hour"],
  ["stop_fee", "Extra stop"],
  ["extra_passenger_fee", "Extra passenger"],
  ["airport_initial_charge", "Airport initial charge"],
  ["cancellation_fee", "Cancellation fee"],
  ["minimum_fare", "Minimum fare"],
  ["hourly_rate", "Hourly service rate"],
];

export default function RateCardEditor({ card, onSaved }) {
  const [values, setValues] = useState({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const locked = Boolean(card.locked);

  const handleChange = (key, value) => setValues((prev) => ({ ...prev, [key]: value }));

  const handleSave = async () => {
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const res = await base44.functions.invoke("updateCarrierRateCard", {
        card_id: card.id,
        values,
      });
      if (res.data?.error) {
        setError(res.data.error);
      } else {
        setValues({});
        setMessage(
          res.data?.changes?.length
            ? "Rate card updated and logged with date and time."
            : "No changes to save."
        );
        onSaved?.(res.data.card);
      }
    } catch (e) {
      setError(e?.response?.data?.error || "Could not save the rate card.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <CardTitle className="text-lg">Rate card</CardTitle>
          {locked ? (
            <Badge className="bg-blue-100 text-blue-800 gap-1">
              <Lock className="w-3 h-3" /> Locked to official Atlanta taxi rates
            </Badge>
          ) : (
            <Badge className="bg-brand/20 text-foreground">Your own carrier rates</Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        {locked ? (
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">{card.locked_reason}</p>
            <div className="divide-y rounded-lg border">
              {TAXI_ROWS.map(([label, key]) => (
                <div key={key} className="flex justify-between px-4 py-2 text-sm">
                  <span className="text-muted-foreground">{label}</span>
                  <span className="font-semibold">${Number(card[key] || 0).toFixed(2)}</span>
                </div>
              ))}
            </div>
            {(card.flat_rates || []).length > 0 && (
              <div className="divide-y rounded-lg border">
                {card.flat_rates.map((f) => (
                  <div key={f.zone_name} className="flex justify-between px-4 py-2 text-sm">
                    <span className="text-muted-foreground">{f.zone_name}</span>
                    <span className="font-semibold">${Number(f.amount || 0).toFixed(2)}</span>
                  </div>
                ))}
              </div>
            )}
            <p className="text-xs text-muted-foreground">
              The official City of Atlanta rate is the legal ceiling for taxi trips. No surge is allowed.
            </p>
          </div>
        ) : (
          <>
            <div className="grid sm:grid-cols-2 gap-4">
              {LIMO_FIELDS.map(([key, label]) => (
                <div key={key}>
                  <Label className="text-sm mb-1 block">{label}</Label>
                  <Input
                    type="number"
                    step="0.01"
                    min="0"
                    value={values[key] ?? card[key] ?? 0}
                    onChange={(e) => handleChange(key, e.target.value)}
                  />
                </div>
              ))}
            </div>

            {(card.flat_rates || []).length > 0 && (
              <div>
                <Label className="text-sm block mb-1">Flat rates</Label>
                <div className="divide-y rounded-lg border">
                  {card.flat_rates.map((f) => (
                    <div key={f.zone_name} className="flex justify-between px-4 py-2 text-sm">
                      <span className="text-muted-foreground">{f.zone_name}</span>
                      <span className="font-semibold">${Number(f.amount || 0).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {error && <p className="text-sm text-red-600">{error}</p>}
            {message && <p className="text-sm text-green-600">{message}</p>}

            <Button onClick={handleSave} disabled={saving} className="gap-2">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Save rate card
            </Button>
            <p className="text-xs text-muted-foreground">
              Every change is stored with date and time as evidence that these are your published rates.
            </p>
          </>
        )}

        {(card.history || []).length > 0 && (
          <div>
            <Label className="text-sm block mb-2">Change log</Label>
            <div className="space-y-1 max-h-40 overflow-y-auto text-xs">
              {[...card.history].reverse().slice(0, 8).map((h, i) => (
                <div key={i} className="flex justify-between gap-3 border-b py-1">
                  <span className="text-muted-foreground">{new Date(h.changed_at).toLocaleString()}</span>
                  <span className="text-right">{h.changes}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}