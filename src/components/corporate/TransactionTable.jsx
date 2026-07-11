import React from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";
import moment from "moment";

export default function TransactionTable({ transactions, loading }) {
  return (
    <Card className="bg-card border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg">Transaction History</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-accent/5">
                <th className="p-3 text-left font-semibold text-muted-foreground">ID</th>
                <th className="p-3 text-left font-semibold text-muted-foreground">Date</th>
                <th className="p-3 text-left font-semibold text-muted-foreground">Type</th>
                <th className="p-3 text-left font-semibold text-muted-foreground">Amount</th>
                <th className="p-3 text-left font-semibold text-muted-foreground">Method</th>
                <th className="p-3 text-left font-semibold text-muted-foreground">Status</th>
                <th className="p-3 text-left font-semibold text-muted-foreground">Description</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} className="p-8 text-center"><Loader2 className="w-6 h-6 animate-spin text-brand mx-auto" /></td></tr>
              ) : transactions.length === 0 ? (
                <tr><td colSpan={7} className="p-8 text-center text-muted-foreground">No transactions found</td></tr>
              ) : (
                transactions.map((tx) => (
                  <tr key={tx.id} className="border-b border-border hover:bg-accent/5">
                    <td className="p-3 text-foreground font-mono text-xs">{tx.id.slice(-8)}</td>
                    <td className="p-3 text-foreground text-xs">{moment(tx.created_date).format("DD MMM 'YY")}</td>
                    <td className="p-3 text-foreground capitalize">{tx.type?.replace(/_/g, " ")}</td>
                    <td className="p-3 text-foreground font-semibold">${(tx.amount || 0).toFixed(2)}</td>
                    <td className="p-3 text-foreground capitalize">{tx.payment_method}</td>
                    <td className="p-3">
                      <Badge
                        variant={tx.status === "completed" ? "default" : tx.status === "failed" ? "destructive" : "secondary"}
                        className={tx.status === "completed" ? "bg-green-500 text-white" : ""}
                      >
                        {tx.status}
                      </Badge>
                    </td>
                    <td className="p-3 text-foreground text-xs">{tx.description || "—"}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}