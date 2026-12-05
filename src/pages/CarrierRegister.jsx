import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Building2 } from "lucide-react";
import JoltCabLogo from "@/components/brand/JoltCabLogo";

export default function CarrierRegister() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    company_name: "",
    legal_name: "",
    ein: "",
    carrier_type: "limo_class_b",
    dps_certificate_number: "",
    dps_certificate_expiry: "",
    dps_certificate_file: "",
    insurance_carrier: "",
    insurance_policy_number: "",
    insurance_expiry: "",
    insurance_file: "",
    contact_name: "",
    contact_email: "",
    contact_phone: "",
    address: "",
    city: "",
    state: "GA",
    zip: "",
  });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState("");
  const [error, setError] = useState("");

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const upload = async (key, file) => {
    if (!file) return;
    setUploading(key);
    try {
      const res = await base44.integrations.Core.UploadPrivateFile({ file });
      set(key, res.file_uri);
    } catch (e) {
      setError("Upload failed. Try again.");
    } finally {
      setUploading("");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!user) {
      base44.auth.redirectToLogin("/CarrierRegister");
      return;
    }
    setSaving(true);
    try {
      const res = await base44.functions.invoke("registerCarrier", {
        ...form,
        contact_email: form.contact_email || user.email,
      });
      if (res.data?.error) {
        setError(res.data.error);
      } else {
        navigate("/CarrierPortal");
      }
    } catch (err) {
      setError(err?.response?.data?.error || "Registration failed. Check the required fields.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-background py-10 px-4">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex justify-center">
          <JoltCabLogo size="md" />
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              <Building2 className="w-5 h-5 text-brand" />
              Affiliated carrier registration
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              JoltCab is a transportation referral service. Trips are performed by licensed affiliated carriers:
              Georgia DPS Class B limousine companies and registered taxi services.
            </p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm mb-1 block">Company name *</Label>
                  <Input value={form.company_name} onChange={(e) => set("company_name", e.target.value)} required />
                </div>
                <div>
                  <Label className="text-sm mb-1 block">Legal name</Label>
                  <Input value={form.legal_name} onChange={(e) => set("legal_name", e.target.value)} />
                </div>
                <div>
                  <Label className="text-sm mb-1 block">EIN *</Label>
                  <Input value={form.ein} onChange={(e) => set("ein", e.target.value)} required />
                </div>
                <div>
                  <Label className="text-sm mb-1 block">Carrier type *</Label>
                  <Select value={form.carrier_type} onValueChange={(v) => set("carrier_type", v)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="limo_class_b">Limousine (DPS Class B certificate)</SelectItem>
                      <SelectItem value="taxi">Taxi (registered / licensed service)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-sm mb-1 block">DPS certificate number</Label>
                  <Input
                    value={form.dps_certificate_number}
                    onChange={(e) => set("dps_certificate_number", e.target.value)}
                  />
                </div>
                <div>
                  <Label className="text-sm mb-1 block">DPS certificate expiry</Label>
                  <Input
                    type="date"
                    value={form.dps_certificate_expiry}
                    onChange={(e) => set("dps_certificate_expiry", e.target.value)}
                  />
                </div>
                <div className="sm:col-span-2">
                  <Label className="text-sm mb-1 block">DPS certificate file</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      type="file"
                      accept="image/*,application/pdf"
                      onChange={(e) => upload("dps_certificate_file", e.target.files?.[0])}
                    />
                    {uploading === "dps_certificate_file" && <Loader2 className="w-4 h-4 animate-spin" />}
                  </div>
                </div>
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
                  <Label className="text-sm mb-1 block">Insurance expiry</Label>
                  <Input type="date" value={form.insurance_expiry} onChange={(e) => set("insurance_expiry", e.target.value)} />
                </div>
                <div>
                  <Label className="text-sm mb-1 block">Insurance certificate file</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      type="file"
                      accept="image/*,application/pdf"
                      onChange={(e) => upload("insurance_file", e.target.files?.[0])}
                    />
                    {uploading === "insurance_file" && <Loader2 className="w-4 h-4 animate-spin" />}
                  </div>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4 pt-4 border-t">
                <div>
                  <Label className="text-sm mb-1 block">Contact name</Label>
                  <Input value={form.contact_name} onChange={(e) => set("contact_name", e.target.value)} />
                </div>
                <div>
                  <Label className="text-sm mb-1 block">Contact email *</Label>
                  <Input
                    type="email"
                    value={form.contact_email}
                    onChange={(e) => set("contact_email", e.target.value)}
                    placeholder={user?.email || "ops@yourcompany.com"}
                  />
                </div>
                <div>
                  <Label className="text-sm mb-1 block">Contact phone *</Label>
                  <Input value={form.contact_phone} onChange={(e) => set("contact_phone", e.target.value)} required />
                </div>
                <div>
                  <Label className="text-sm mb-1 block">Address</Label>
                  <Input value={form.address} onChange={(e) => set("address", e.target.value)} />
                </div>
                <div>
                  <Label className="text-sm mb-1 block">City</Label>
                  <Input value={form.city} onChange={(e) => set("city", e.target.value)} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-sm mb-1 block">State</Label>
                    <Input value={form.state} onChange={(e) => set("state", e.target.value)} />
                  </div>
                  <div>
                    <Label className="text-sm mb-1 block">ZIP</Label>
                    <Input value={form.zip} onChange={(e) => set("zip", e.target.value)} />
                  </div>
                </div>
              </div>

              {error && <p className="text-sm text-red-600">{error}</p>}

              <Button type="submit" disabled={saving} className="w-full gap-2">
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Building2 className="w-4 h-4" />}
                Register carrier
              </Button>
              <p className="text-xs text-muted-foreground text-center">
                Files are stored privately. Already registered?{" "}
                <Link to="/CarrierPortal" className="text-brand underline">Go to your carrier portal</Link>
              </p>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}