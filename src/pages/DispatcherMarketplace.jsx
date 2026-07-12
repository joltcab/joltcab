import React, { useState, useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { useToast } from "@/components/ui/use-toast";
import { createPageUrl } from "@/utils";
import DispatcherCard from "@/components/marketplace/DispatcherCard";
import { ArrowLeft, Search, Plus, Edit, Headphones, Globe, MapPin, Briefcase, Star } from "lucide-react";

export default function DispatcherMarketplace() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState("browse");
  const [search, setSearch] = useState("");
  const [availFilter, setAvailFilter] = useState("all");
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    display_name: "", bio: "", experience_years: 0,
    coverage_areas_text: "", languages_text: "",
    availability: "on_demand", hourly_rate: 0, phone: "", country: ""
  });

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const isAuth = await base44.auth.isAuthenticated();
        if (!isAuth) { base44.auth.redirectToLogin(createPageUrl("DispatcherMarketplace")); return; }
        const me = await base44.auth.me();
        setUser(me);
        setForm(f => ({ ...f, display_name: me.full_name || "" }));
      } catch {
        base44.auth.redirectToLogin(createPageUrl("DispatcherMarketplace"));
      } finally {
        setLoading(false);
      }
    };
    checkAuth();
  }, []);

  const { data: listings = [], isLoading: listingsLoading } = useQuery({
    queryKey: ["dispatcherListings"],
    queryFn: () => base44.entities.DispatcherListing.filter({ status: "available" }, "-rating", 50)
  });

  const { data: myListing } = useQuery({
    queryKey: ["myDispatcherListing", user?.email],
    queryFn: async () => { const r = await base44.entities.DispatcherListing.filter({ dispatcher_email: user.email }); return r?.[0] || null; },
    enabled: !!user
  });

  useEffect(() => {
    if (myListing) {
      setForm({
        display_name: myListing.display_name || "",
        bio: myListing.bio || "",
        experience_years: myListing.experience_years || 0,
        coverage_areas_text: (myListing.coverage_areas || []).join(", "),
        languages_text: (myListing.languages || []).join(", "),
        availability: myListing.availability || "on_demand",
        hourly_rate: myListing.hourly_rate || 0,
        phone: myListing.phone || "",
        country: myListing.country || ""
      });
    }
  }, [myListing]);

  const filtered = (listings || []).filter(l => {
    const matchSearch = !search ||
      l.display_name?.toLowerCase().includes(search.toLowerCase()) ||
      l.bio?.toLowerCase().includes(search.toLowerCase()) ||
      l.coverage_areas?.some(a => a.toLowerCase().includes(search.toLowerCase()));
    const matchAvail = availFilter === "all" || l.availability === availFilter;
    return matchSearch && matchAvail;
  });

  const handleSave = async () => {
    if (!form.display_name) {
      toast({ variant: "destructive", title: "Error", description: "Nombre es obligatorio" });
      return;
    }
    setSaving(true);
    try {
      const data = {
        dispatcher_email: user.email,
        display_name: form.display_name,
        bio: form.bio,
        experience_years: Number(form.experience_years) || 0,
        coverage_areas: form.coverage_areas_text.split(",").map(s => s.trim()).filter(Boolean),
        languages: form.languages_text.split(",").map(s => s.trim()).filter(Boolean),
        availability: form.availability,
        hourly_rate: Number(form.hourly_rate) || 0,
        phone: form.phone,
        country: form.country,
        status: "available"
      };
      if (myListing) {
        await base44.entities.DispatcherListing.update(myListing.id, data);
      } else {
        await base44.entities.DispatcherListing.create(data);
      }
      queryClient.invalidateQueries({ queryKey: ["myDispatcherListing"] });
      queryClient.invalidateQueries({ queryKey: ["dispatcherListings"] });
      toast({ title: "Guardado", description: "Tu perfil de dispatcher ha sido actualizado" });
      setView("browse");
    } catch (err) {
      toast({ variant: "destructive", title: "Error", description: err?.message || "No se pudo guardar" });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-muted border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-3">
          <button onClick={() => window.location.href = createPageUrl("UserDashboard")} className="p-2 hover:bg-muted rounded-lg transition-colors">
            <ArrowLeft className="w-5 h-5 text-muted-foreground" />
          </button>
          <div className="flex-1">
            <h1 className="font-bold text-foreground flex items-center gap-2">
              <Headphones className="w-5 h-5 text-primary" /> Marketplace de Dispatchers
            </h1>
            <p className="text-xs text-muted-foreground">Encuentra dispatchers independientes o publica tus servicios</p>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6 space-y-6">
        {/* View Toggle */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setView("browse")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${view === "browse" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-muted/80"}`}
          >
            Explorar dispatchers
          </button>
          <button
            onClick={() => setView("manage")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${view === "manage" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-muted/80"}`}
          >
            {myListing ? "Mi perfil" : "Publicar servicios"}
          </button>
        </div>

        {view === "browse" && (
          <>
            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Buscar por nombre, área o idioma..."
                  className="w-full rounded-lg border border-input bg-background pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
              <select
                value={availFilter}
                onChange={(e) => setAvailFilter(e.target.value)}
                className="rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              >
                <option value="all">Todas las disponibilidades</option>
                <option value="full_time">Tiempo completo</option>
                <option value="part_time">Medio tiempo</option>
                <option value="contract">Contrato</option>
                <option value="on_demand">Bajo demanda</option>
              </select>
            </div>

            {/* Grid */}
            {listingsLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="w-8 h-8 border-4 border-muted border-t-primary rounded-full animate-spin" />
              </div>
            ) : filtered.length === 0 ? (
              <div className="bg-card border border-border rounded-xl p-8 text-center">
                <Headphones className="w-10 h-10 text-muted-foreground mx-auto mb-2" />
                <p className="text-muted-foreground text-sm">No se encontraron dispatchers. Intenta ajustar los filtros.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filtered.map(l => (
                  <DispatcherCard key={l.id} listing={l} onContact={(listing) => {
                    if (listing.phone) {
                      window.location.href = `tel:${listing.phone}`;
                    } else {
                      toast({ title: "Sin teléfono", description: "Este dispatcher no tiene teléfono de contacto." });
                    }
                  }} />
                ))}
              </div>
            )}
          </>
        )}

        {view === "manage" && (
          <div className="max-w-2xl bg-card border border-border rounded-xl p-6 space-y-5">
            <div className="flex items-center gap-2">
              {myListing ? <Edit className="w-5 h-5 text-primary" /> : <Plus className="w-5 h-5 text-primary" />}
              <h2 className="font-bold text-foreground">{myListing ? "Editar mi perfil" : "Publicar mis servicios"}</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-sm font-medium text-foreground">Nombre visible *</label>
                <input
                  value={form.display_name}
                  onChange={(e) => setForm(f => ({ ...f, display_name: e.target.value }))}
                  className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  placeholder="Tu nombre o empresa"
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-sm font-medium text-foreground">Biografía</label>
                <textarea
                  value={form.bio}
                  onChange={(e) => setForm(f => ({ ...f, bio: e.target.value }))}
                  rows={3}
                  className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-none"
                  placeholder="Describe tu experiencia como dispatcher..."
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">Años de experiencia</label>
                <input
                  type="number"
                  value={form.experience_years}
                  onChange={(e) => setForm(f => ({ ...f, experience_years: e.target.value }))}
                  className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  placeholder="5"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">Tarifa por hora (USD)</label>
                <input
                  type="number"
                  value={form.hourly_rate}
                  onChange={(e) => setForm(f => ({ ...f, hourly_rate: e.target.value }))}
                  className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  placeholder="15"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">Disponibilidad</label>
                <select
                  value={form.availability}
                  onChange={(e) => setForm(f => ({ ...f, availability: e.target.value }))}
                  className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  <option value="full_time">Tiempo completo</option>
                  <option value="part_time">Medio tiempo</option>
                  <option value="contract">Contrato</option>
                  <option value="on_demand">Bajo demanda</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">Teléfono</label>
                <input
                  value={form.phone}
                  onChange={(e) => setForm(f => ({ ...f, phone: e.target.value }))}
                  className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  placeholder="+1 555 000 0000"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">País</label>
                <input
                  value={form.country}
                  onChange={(e) => setForm(f => ({ ...f, country: e.target.value }))}
                  className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  placeholder="México"
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-sm font-medium text-foreground">Áreas de cobertura (separadas por comas)</label>
                <input
                  value={form.coverage_areas_text}
                  onChange={(e) => setForm(f => ({ ...f, coverage_areas_text: e.target.value }))}
                  className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  placeholder="CDMX, Monterrey, Guadalajara"
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-sm font-medium text-foreground">Idiomas (separados por comas)</label>
                <input
                  value={form.languages_text}
                  onChange={(e) => setForm(f => ({ ...f, languages_text: e.target.value }))}
                  className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  placeholder="Español, Inglés"
                />
              </div>
            </div>

            <button
              onClick={handleSave}
              disabled={saving}
              className="w-full bg-primary text-primary-foreground font-semibold py-3 rounded-lg hover:bg-primary/90 disabled:opacity-40 transition-colors"
            >
              {saving ? "Guardando..." : myListing ? "Actualizar perfil" : "Publicar perfil"}
            </button>
          </div>
        )}
      </main>
    </div>
  );
}