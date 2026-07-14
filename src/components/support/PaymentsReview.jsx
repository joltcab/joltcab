import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, Inbox } from "lucide-react";

export default function PaymentsReview({ transactions, earnings }) {
  const total = transactions.length + earnings.length;
  return (
    <Card className="flex flex-col h-full">
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <Clock className="w-4 h-4 text-amber-600" />
          Pagos en Revisión
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-1 overflow-auto max-h-[420px] space-y-2">
        {total === 0 ? (
          <div className="text-center text-muted-foreground py-8 text-sm">
            <Inbox className="w-8 h-8 mx-auto mb-2 opacity-40" />
            No hay pagos en revisión.
          </div>
        ) : (
          <>
            {transactions.map(t => (
              <div key={t.id} className="border rounded-lg p-3 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-sm">${t.amount?.toFixed(2)} {t.currency}</span>
                  <Badge variant="outline" className="text-xs bg-amber-500/10 text-amber-600 border-amber-500/30">Transacción</Badge>
                </div>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span className="truncate">{t.user_email}</span>
                  <span>{t.type === "ride_payment" ? "Viaje" : t.type}</span>
                </div>
              </div>
            ))}
            {earnings.map(e => (
              <div key={e.id} className="border rounded-lg p-3 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-sm">${e.total_earnings?.toFixed(2) || e.net_amount?.toFixed(2)}</span>
                  <Badge variant="outline" className="text-xs bg-blue-500/10 text-blue-600 border-blue-500/30">Ganancia</Badge>
                </div>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span className="truncate">{e.driver_email}</span>
                  <span>Pend. de pago</span>
                </div>
              </div>
            ))}
          </>
        )}
      </CardContent>
    </Card>
  );
}