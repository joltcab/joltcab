import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Wallet, Plus } from "lucide-react";

export default function WalletBalanceCard({ wallet, onAddFunds }) {
  return (
    <Card className="bg-card border-border">
      <CardContent className="p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
            <Wallet className="w-5 h-5 text-brand" /> Wallet Amount
          </h3>
          <Button size="icon" variant="ghost" onClick={onAddFunds} className="h-8 w-8 text-brand hover:text-brand-dark">
            <Plus className="w-5 h-5" />
          </Button>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-sm text-muted-foreground">Balance:</span>
          <span className="text-2xl font-extrabold text-foreground">
            ${(wallet?.balance || 0).toFixed(2)}
          </span>
          <span className="text-sm text-muted-foreground">{wallet?.currency || "USD"}</span>
        </div>
      </CardContent>
    </Card>
  );
}