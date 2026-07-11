import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { ChevronRight } from "lucide-react";
import { createPageUrl } from "@/utils";

export default function QuickLinkCard({ icon: Icon, label, desc, href }) {
  return (
    <Card
      className="bg-card border-border hover:border-brand hover:shadow-lg hover:shadow-brand/5 transition-all cursor-pointer group"
      onClick={() => (window.location.href = createPageUrl(href))}
    >
      <CardContent className="p-6">
        <div className="flex items-center gap-4">
          <div className="bg-brand/10 p-4 rounded-xl group-hover:bg-brand/20 transition-colors">
            <Icon className="w-6 h-6 text-brand" />
          </div>
          <div className="flex-1">
            <h3 className="font-bold text-foreground">{label}</h3>
            <p className="text-sm text-muted-foreground">{desc}</p>
          </div>
          <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-brand group-hover:translate-x-1 transition-all" />
        </div>
      </CardContent>
    </Card>
  );
}