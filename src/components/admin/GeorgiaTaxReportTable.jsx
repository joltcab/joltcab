import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const money = (n) => `$${(Number(n) || 0).toFixed(2)}`;

export default function GeorgiaTaxReportTable({ rows = [], totals = {} }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Consolidado por carrier</CardTitle>
      </CardHeader>
      <CardContent className="p-0 overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Carrier</TableHead>
              <TableHead>EIN</TableHead>
              <TableHead className="text-right">Viajes</TableHead>
              <TableHead className="text-right">Millas</TableHead>
              <TableHead className="text-right">Tarifa bruta</TableHead>
              <TableHead className="text-right">Impuesto estatal</TableHead>
              <TableHead className="text-right">Aeropuerto</TableHead>
              <TableHead className="text-right">Pasajeros extra</TableHead>
              <TableHead className="text-right">Stripe</TableHead>
              <TableHead className="text-right">Pago al carrier</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 && (
              <TableRow>
                <TableCell colSpan={10} className="text-sm text-muted-foreground">
                  No hay carriers ni viajes en este periodo.
                </TableCell>
              </TableRow>
            )}
            {rows.map((row) => (
              <TableRow key={row.carrier_id || row.carrier_name}>
                <TableCell className="font-medium">
                  {row.carrier_name}
                  {row.status && row.status !== "active" && (
                    <span className="ml-2 text-xs text-muted-foreground">({row.status})</span>
                  )}
                </TableCell>
                <TableCell className="text-xs text-muted-foreground">{row.ein || "-"}</TableCell>
                <TableCell className="text-right">{row.trips}</TableCell>
                <TableCell className="text-right">{(Number(row.miles) || 0).toFixed(1)}</TableCell>
                <TableCell className="text-right">{money(row.gross_fares)}</TableCell>
                <TableCell className="text-right">{money(row.transport_tax)}</TableCell>
                <TableCell className="text-right">{money(row.airport_charges)}</TableCell>
                <TableCell className="text-right">{money(row.extra_passenger_fees)}</TableCell>
                <TableCell className="text-right">{money(row.stripe_fees)}</TableCell>
                <TableCell className="text-right">{money(row.carrier_payout)}</TableCell>
              </TableRow>
            ))}
            {rows.length > 0 && (
              <TableRow className="bg-muted/50 font-semibold">
                <TableCell colSpan={2}>Total consolidado</TableCell>
                <TableCell className="text-right">{totals.total_rides || 0}</TableCell>
                <TableCell className="text-right">{(Number(totals.total_miles) || 0).toFixed(1)}</TableCell>
                <TableCell className="text-right">{money(totals.total_gross_fares)}</TableCell>
                <TableCell className="text-right">{money(totals.total_transport_tax)}</TableCell>
                <TableCell className="text-right">{money(totals.total_airport_charges)}</TableCell>
                <TableCell className="text-right">{money(totals.total_extra_passenger_fees)}</TableCell>
                <TableCell className="text-right">{money(totals.total_stripe_fees)}</TableCell>
                <TableCell className="text-right">{money(totals.total_carrier_payout)}</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}