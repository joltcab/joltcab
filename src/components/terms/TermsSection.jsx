import React from "react";
import { ShieldCheck } from "lucide-react";

export default function TermsSection({ id, icon: Icon, title, badge, children }) {
  return (
    <section id={id} className="scroll-mt-20 space-y-3">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
          <Icon className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-foreground">{title}</h2>
          {badge && (
            <span className="text-xs text-muted-foreground">{badge}</span>
          )}
        </div>
      </div>
      <div className="prose prose-sm dark:prose-invert max-w-none text-muted-foreground space-y-2 pl-1">
        {children}
      </div>
    </section>
  );
}