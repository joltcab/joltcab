import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, ShieldCheck, RefreshCw } from "lucide-react";
import OfficialRateForm from "@/components/carrier/OfficialRateForm";

const statusStyle = {
  active: "bg-green-100 text-green-800",
  pending_documents: "bg-yellow-100 text-yellow-800",
  pending_verification: "bg-yellow-100 text-yellow-800",
  suspended: "bg-red-100 text-red-800",
  rejected: "bg-red-100 text-red-800",
};

function daysLabel(days) {
  if (days === null || days === undefined) return "no expiry";
  if (days < 0) return `expired ${Math.abs(days)}d ago`;
  return `${days}d left`;
}

export default function AdminCarriers() {
  const { user, isLoadingAuth } = useAuth();
  const [carriers, setCarriers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");

  const load = async () => {
    const rows = await base44.entities.Carrier.list("-created_date", 300);
    setCarriers(rows);
    setLoading(false);
  };

  useEffect(() => {
    if (!isLoadingAuth && user?.role === "admin") load();
  }, [isLoadingAuth, user?.role]);

  const setStatus = async (carrier, status, reason = "") => {
    setBusy(carrier.id);
    await base44.entities.Carrier.update(carrier.id, {
      status,
      suspended_reason: reason,
      approved_at: status === "active" ? new Date().toISOString() : carrier.approved_at,
      approved_by: status === "active" ? user.email : carrier.approved_by,
    });
    await load();
    setBusy("");
  };

  const runCompliance = async () => {
    setBusy("compliance");
    setMessage("");
    try {
      const res = await base44.functions.invoke("checkCarrierCompliance", {});
      const d = res.data || {};
      setMessage(
        `Checked ${d.checked ?? 0} carriers · ${d.alerts ?? 0} alerts · ${d.suspended ?? 0} suspended · ${d.reactivated ?? 0} reactivated`
      );
      await load();
    } catch (e) {
      setMessage("Compliance check failed. Admin access is required.");
    } finally {
      setBusy("");
    }
  };

  if (isLoadingAuth) return <Loader2 className="w-6 h-6 animate-spin" />;
  if (user?.role !== "admin") {
    return <div className="p-8 text-sm text-muted-foreground">Admin access required.</div>;
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold font-heading">Affiliated carriers</h1>
          <p className="text-sm text-muted-foreground">
            Document status, compliance and rate cards of every carrier.
          </p>
        </div>
        <Button onClick={runCompliance} disabled={busy === "compliance"} variant="outline" className="gap-2">
          {busy === "compliance" ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
          Run compliance check
        </Button>
      </div>

      {message && <p className="text-sm text-muted-foreground">{message}</p>}

      <Card>
        <CardHeader><CardTitle className="text-lg">Carrier list</CardTitle></CardHeader>
        <CardContent>
          {loading ? (
            <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
          ) : carriers.length === 0 ? (
            <p className="text-sm text-muted-foreground">No carriers registered yet.</p>
          ) : (
            <div className="divide-y">
              {carriers.map((c) => (
                <div key={c.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-[220px]">
                    <p className="font-semibold">{c.company_name}</p>
                    <p className="text-xs text-muted-foreground">
                      {c.carrier_type === "taxi" ? "Taxi" : "Limo Class B"} · EIN {c.ein} · {c.contact_email}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Insurance {daysLabel(c.days_to_insurance_expiry)} · DPS {daysLabel(c.days_to_dps_expiry)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge className={statusStyle[c.status] || "bg-slate-100 text-slate-800"}>
                      {String(c.status).replace(/_/g, " ")}
                    </Badge>
                    <Badge variant="outline">{c.compliance_status || "ok"}</Badge>
                    <Badge variant="outline">{c.stripe_connect_status || "not connected"}</Badge>
                    {c.status !== "active" && (
                      <Button size="sm" disabled={busy === c.id} onClick={() => setStatus(c, "active")} className="gap-1">
                        <ShieldCheck className="w-3 h-3" /> Approve
                      </Button>
                    )}
                    {c.status === "active" && (
                      <Button
                        size="sm"
                        variant="destructive"
                        disabled={busy === c.id}
                        onClick={() => setStatus(c, "suspended", "Suspended by administrator")}
                      >
                        Suspend
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <OfficialRateForm />
    </div>
  );
}