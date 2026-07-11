import React from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CreditCard, Plus, Check, X } from "lucide-react";

export default function CorporateCardList({ cards, onAddCard, onSelect, onRemove }) {
  return (
    <Card className="bg-card border-border">
      <CardHeader className="pb-3 flex-row items-center justify-between">
        <CardTitle className="text-lg">Select Card</CardTitle>
        <Button size="icon" variant="ghost" onClick={onAddCard} className="h-8 w-8 text-brand hover:text-brand-dark">
          <Plus className="w-5 h-5" />
        </Button>
      </CardHeader>
      <CardContent className="p-3 pt-0 space-y-2">
        {cards.length === 0 ? (
          <div className="text-center py-6 text-sm text-muted-foreground">
            <CreditCard className="w-8 h-8 mx-auto mb-2 opacity-40" />
            No saved cards. Click + to add one.
          </div>
        ) : (
          cards.map((card) => (
            <div
              key={card.id}
              onClick={() => !card.is_default && onSelect(card)}
              className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-colors ${
                card.is_default
                  ? "border-brand bg-brand/10"
                  : "border-border hover:bg-accent/10"
              }`}
            >
              <div>
                <span className="text-xs text-muted-foreground uppercase tracking-wide">{card.brand || "Card"}</span>
                <p className="font-mono text-sm text-foreground">**** **** **** {card.last4}</p>
              </div>
              <div className="flex items-center gap-2">
                {card.is_default && (
                  <span className="flex items-center gap-1 text-xs font-semibold text-brand">
                    <Check className="w-4 h-4" /> Selected
                  </span>
                )}
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={(e) => { e.stopPropagation(); onRemove(card); }}
                  className="h-7 w-7 text-muted-foreground hover:text-destructive"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}