import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useToast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Save, Building2, Palette, MapPin, Upload, CreditCard } from "lucide-react";
import { Link } from "react-router-dom";

const TIMEZONES = [
  "America/New_York", "America/Chicago", "America/Denver", "America/Los_Angeles",
  "America/Mexico_City", "America/Bogota", "America/Lima", "America/Santiago",
  "America/Buenos_Aires", "America/Sao_Paulo", "Europe/Madrid", "Europe/London",
  "UTC",
];

const CURRENCIES = ["USD", "EUR", "MXN", "COP", "PEN", "CLP", "ARS", "BRL"];

export default function TenantSettings() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [user, setUser] = useState(null);
  const [form, setForm] = useState({
    name: "", legal_name: "", tax_id: "", logo_url: "",
    brand_primary_color: "#FFD700", contact_email: "", contact_phone: "",
    address: "", country: "", timezone: "America/New_York", default_currency: "USD",
    subdomain: "", custom_domain: "",
  });

  useEffect(() => {
    base44.auth.me()
      .then(u => {
        setUser(u);
        if (u?.role !== "tenant_admin") {
          setLoading(false);
          return;
        }
        return base44.functions.invoke("manageTenantSettings", { action: "get" });
      })
      .then(res => {
        if (res?.data?.tenant) {
          const t = res.data.tenant;
          setForm(prev => ({
            ...prev,
            name: t.name || "",
            legal_name: t.legal_name || "",
            tax_id: t.tax_id || "",
            logo_url: t.logo_url || "",
            brand_primary_color: t.brand_primary_color || "#FFD700",
            contact_email: t.contact_email || "",
            contact_phone: t.contact_phone || "",
            address: t.address || "",
            country: t.country || "",
            timezone: t.timezone || "America/New_York",
            default_currency: t.default_currency || "USD",
            subdomain: t.subdomain || "",
            custom_domain: t.custom_domain || "",
          }));
        }
      })
      .catch(err => {
        toast({
          variant: "destructive",
          title: "Error",
          description: err?.response?.data?.error || err?.message || "Could not load settings.",
        });
      })
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      handleChange("logo_url", file_url);
      toast({ title: "Logo uploaded", description: "Don't forget to save your changes." });
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Upload failed",
        description: err?.message || "Could not upload logo.",
      });
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await base44.functions.invoke("manageTenantSettings", { action: "update", data: form });
      toast({ title: "Settings saved", description: "Your company profile has been updated." });
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Save failed",
        description: err?.response?.data?.error || err?.message || "Could not save settings.",
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  if (!user || user.role !== "tenant_admin") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <div className="text-center space-y-3 max-w-sm">
          <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
            <Building2 className="w-7 h-7 text-primary" />
          </div>
          <h2 className="text-lg font-bold text-foreground">Acceso restringido</h2>
          <p className="text-sm text-muted-foreground">
            Necesitas una cuenta de administrador de empresa para acceder a esta página.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="max-w-3xl mx-auto px-4 py-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                <Building2 className="w-5 h-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-foreground">Company Settings</h1>
                <p className="text-sm text-muted-foreground">Manage your company profile and branding</p>
              </div>
            </div>
            <Link
              to="/Billing"
              className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors"
            >
              <CreditCard className="w-4 h-4" /> Billing
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8 space-y-6">
        {/* Company Profile */}
        <section className="rounded-xl border border-border bg-card p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Building2 className="w-4 h-4 text-primary" />
            <h2 className="font-bold text-foreground">Company Profile</h2>
          </div>

          {form.logo_url && (
            <div className="flex items-center gap-3">
              <img src={form.logo_url} alt="Logo" className="w-16 h-16 rounded-lg object-contain border border-border bg-muted" />
              <span className="text-xs text-muted-foreground">Current logo</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="name">Display Name</Label>
              <Input id="name" value={form.name} onChange={e => handleChange("name", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="legal_name">Legal Name</Label>
              <Input id="legal_name" value={form.legal_name} onChange={e => handleChange("legal_name", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="tax_id">Tax ID (RFC / EIN / VAT)</Label>
              <Input id="tax_id" value={form.tax_id} onChange={e => handleChange("tax_id", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="logo">Logo</Label>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" asChild className="cursor-pointer">
                  <label htmlFor="logo-upload" className="flex items-center gap-2 cursor-pointer">
                    {uploadingLogo ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                    Upload
                  </label>
                </Button>
                <input id="logo-upload" type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} disabled={uploadingLogo} />
                {form.logo_url && <span className="text-xs text-green-600">✓ Uploaded</span>}
              </div>
            </div>
          </div>
        </section>

        {/* Branding */}
        <section className="rounded-xl border border-border bg-card p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Palette className="w-4 h-4 text-primary" />
            <h2 className="font-bold text-foreground">Branding</h2>
          </div>
          <div className="flex items-center gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="brand_color">Brand Primary Color</Label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  id="brand_color"
                  value={form.brand_primary_color}
                  onChange={e => handleChange("brand_primary_color", e.target.value)}
                  className="w-12 h-9 rounded-md border border-border cursor-pointer bg-transparent"
                />
                <Input
                  value={form.brand_primary_color}
                  onChange={e => handleChange("brand_primary_color", e.target.value)}
                  className="w-32"
                />
                <div className="w-9 h-9 rounded-md border border-border" style={{ backgroundColor: form.brand_primary_color }} />
              </div>
            </div>
          </div>
        </section>

        {/* Contact & Address */}
        <section className="rounded-xl border border-border bg-card p-6 space-y-4">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-primary" />
            <h2 className="font-bold text-foreground">Contact & Address</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="contact_email">Contact Email</Label>
              <Input id="contact_email" type="email" value={form.contact_email} onChange={e => handleChange("contact_email", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="contact_phone">Contact Phone</Label>
              <Input id="contact_phone" value={form.contact_phone} onChange={e => handleChange("contact_phone", e.target.value)} />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="address">Address</Label>
            <Textarea id="address" value={form.address} onChange={e => handleChange("address", e.target.value)} rows={2} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="country">Country</Label>
              <Input id="country" value={form.country} onChange={e => handleChange("country", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="timezone">Timezone</Label>
              <Select value={form.timezone} onValueChange={v => handleChange("timezone", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {TIMEZONES.map(tz => <SelectItem key={tz} value={tz}>{tz.replace(/_/g, " ")}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="currency">Currency</Label>
              <Select value={form.default_currency} onValueChange={v => handleChange("default_currency", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {CURRENCIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
        </section>

        {/* Domains */}
        <section className="rounded-xl border border-border bg-card p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Building2 className="w-4 h-4 text-primary" />
            <h2 className="font-bold text-foreground">Domains</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="subdomain">Subdomain</Label>
              <Input id="subdomain" value={form.subdomain} onChange={e => handleChange("subdomain", e.target.value)} placeholder="acme.joltcab.app" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="custom_domain">Custom Domain</Label>
              <Input id="custom_domain" value={form.custom_domain} onChange={e => handleChange("custom_domain", e.target.value)} placeholder="taxi.acme.com" />
            </div>
          </div>
        </section>

        {/* Save */}
        <div className="flex justify-end">
          <Button onClick={handleSave} disabled={saving} className="min-w-32">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {saving ? "Saving…" : "Save Changes"}
          </Button>
        </div>
      </main>
    </div>
  );
}