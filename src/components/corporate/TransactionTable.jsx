import React, { useMemo } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import moment from "moment";

export default function TransactionTable({ transactions, loading, currency = "USD" }) {
  // Compute running wallet balance (oldest → newest)
  const rows = useMemo(() => {
    if (!transactions || transactions.length === 0) return [];
    const sorted = [...transactions].sort(
      (a, b) => new Date(a.created_date) - new Date(b.created_date)
    );
    let running = 0;
    return sorted.map((tx) => {
      const delta =
        tx.type === "withdrawal" || tx.type === "ride_payment" || tx.type === "commission"
          ? -(tx.amount || 0)
          : (tx.amount || 0);
      const before = running;
      running += delta;
      return { ...tx, _before: before, _delta: delta, _after: running };
    }).reverse(); // show newest first
  }, [transactions]);

  return (
    <Card className="bg-card border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg">Wallet Transaction History</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-center">
            <thead>
              <tr className="border-b border-border bg-accent/5">
                <th className="p-3 font-semibold text-muted-foreground">ID</th>
                <th className="p-3 font-semibold text-muted-foreground">Date</th>
                <th className="p-3 font-semibold text-muted-foreground">Currency</th>
                <th className="p-3 font-semibold text-muted-foreground">Wallet Amount</th>
                <th className="p-3 font-semibold text-muted-foreground">Add / Cut</th>
                <th className="p-3 font-semibold text-muted-foreground">Wallet</th>
                <th className="p-3 font-semibold text-muted-foreground">Description</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center">
                    <Loader2 className="w-6 h-6 animate-spin text-brand mx-auto" />
                  </td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-muted-foreground">
                    No transactions found
                  </td>
                </tr>
              ) : (
                rows.map((tx) => (
                  <tr key={tx.id} className="border-b border-border hover:bg-accent/5">
                    <td className="p-3 text-foreground font-mono text-xs">
                      {tx.id.slice(-8).toUpperCase()}
                    </td>
                    <td className="p-3 text-foreground text-xs">
                      {moment(tx.created_date).format("DD MMM 'YY")}
                    </td>
                    <td className="p-3 text-foreground">{tx.currency || currency}</td>
                    <td className="p-3 text-foreground">{tx._before.toFixed(2)}</td>
                    <td
                      className={`p-3 font-semibold ${
                        tx._delta >= 0
                          ? "text-green-600 dark:text-green-400"
                          : "text-red-600 dark:text-red-400"
                      }`}
                    >
                      {tx._delta >= 0 ? "+" : ""}
                      {tx._delta.toFixed(2)}
                    </td>
                    <td className="p-3 text-foreground font-semibold">{tx._after.toFixed(2)}</td>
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