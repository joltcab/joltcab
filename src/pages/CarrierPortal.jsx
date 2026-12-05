import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, Building2, AlertTriangle } from "lucide-react";
import JoltCabLogo from "@/components/brand/JoltCabLogo";
import CarrierDocumentsForm from "@/components/carrier/CarrierDocumentsForm";
import RateCardEditor from "@/components/carrier/RateCardEditor";
import CarrierDrivers from "@/components/carrier/CarrierDrivers";
import CarrierVehicles from "@/components/carrier/CarrierVehicles";

const statusStyle = {
  active: "bg-green-100 text-green-800",
  pending_documents: "bg-yellow-100 text-yellow-800",
  pending_verification: "bg-yellow-100 text-yellow-800",
  suspended: "bg-red-100 text-red-800",
  rejected: "bg-red-100 text-red-800",
};

export default function CarrierPortal() {
  const { user, isLoadingAuth } = useAuth();
  const [carrier, setCarrier] = useState(null);
  const [card, setCard] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    if (!user?.email) {
      setLoading(false);
      return;
    }
    const carriers = await base44.entities.Carrier.filter({ owner_email: user.email });
    const current = carriers[0] || null;
    setCarrier(current);
    if (current) {
      const cards = await base44.entities.CarrierRateCard.filter({ carrier_id: current.id });
      setCard(cards[0] || null);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (!isLoadingAuth) load();
  }, [isLoadingAuth, user?.email]);

  if (isLoadingAuth || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!carrier) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <Card className="max-w-md w-full text-center">
          <CardContent className="pt-8 space-y-4">
            <JoltCabLogo size="md" />
            <p className="text-sm text-muted-foreground">
              You do not have a carrier account yet. Register your affiliated company to receive trips.
            </p>
            <Link to="/CarrierRegister" className="text-brand underline font-semibold">
              Register my carrier
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <JoltCabLogo size="sm" />
            <div>
              <h1 className="text-xl font-bold font-heading">{carrier.company_name}</h1>
              <p className="text-xs text-muted-foreground">
                {carrier.carrier_type === "taxi" ? "Taxi carrier" : "Limousine carrier (DPS Class B)"}
                {carrier.dps_certificate_number ? ` · DPS ${carrier.dps_certificate_number}` : ""}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge className={statusStyle[carrier.status] || "bg-slate-100 text-slate-800"}>
              {String(carrier.status).replace(/_/g, " ")}
            </Badge>
            {carrier.compliance_status === "suspended" && (
              <Badge className="bg-red-100 text-red-800 gap-1">
                <AlertTriangle className="w-3 h-3" /> Documents expired
              </Badge>
            )}
            {carrier.compliance_status === "warning" && (
              <Badge className="bg-yellow-100 text-yellow-800 gap-1">
                <AlertTriangle className="w-3 h-3" /> Renewal due
              </Badge>
            )}
          </div>
        </div>

        {carrier.status === "suspended" && carrier.suspended_reason && (
          <Card className="border-red-200 bg-red-50">
            <CardContent className="pt-4 text-sm text-red-900">
              Suspended: {carrier.suspended_reason}. You will not receive trips until this is resolved.
            </CardContent>
          </Card>
        )}

        <Tabs defaultValue="documents">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="documents">Documents</TabsTrigger>
            <TabsTrigger value="rates">Rate card</TabsTrigger>
            <TabsTrigger value="fleet">Drivers & vehicles</TabsTrigger>
          </TabsList>

          <TabsContent value="documents" className="mt-4">
            <CarrierDocumentsForm carrier={carrier} onSaved={load} />
          </TabsContent>

          <TabsContent value="rates" className="mt-4">
            {card ? (
              <RateCardEditor card={card} onSaved={(updated) => setCard(updated)} />
            ) : (
              <Card>
                <CardHeader><CardTitle className="text-lg">Rate card</CardTitle></CardHeader>
                <CardContent className="text-sm text-muted-foreground flex items-center gap-2">
                  <Building2 className="w-4 h-4" /> Your rate card is being created. Contact support.
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="fleet" className="mt-4 space-y-4">
            <CarrierDrivers carrier={carrier} />
            <CarrierVehicles carrier={carrier} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}