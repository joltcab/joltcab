import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { TrendingUp } from "lucide-react";

export default function StatCard({ icon: Icon, label, value, change }) {
  return (
    <Card className="bg-card border-border hover:border-brand/30 transition-colors">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="bg-brand/10 p-3 rounded-xl">
            <Icon className="w-6 h-6 text-brand" />
          </div>
          {change && (
            <span className="text-sm font-semibold text-brand flex items-center gap-1">
              <TrendingUp className="w-3 h-3" />
              {change}
            </span>
          )}
        </div>
        <p className="text-2xl font-extrabold text-foreground mb-1">{value}</p>
        <p className="text-sm text-muted-foreground">{label}</p>
      </CardContent>
    </Card>
  );
}