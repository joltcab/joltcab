import React from "react";
import { TrendingUp } from "lucide-react";

export default function SubeUpLogo({ size = "md", variant = "light", showWordmark = true }) {
  const markSizes = {
    sm: "h-8 w-8",
    md: "h-11 w-11",
    lg: "h-14 w-14",
    xl: "h-20 w-20",
  };
  const iconSizes = {
    sm: "w-4 h-4",
    md: "w-5 h-5",
    lg: "w-7 h-7",
    xl: "w-10 h-10",
  };
  const textSizes = {
    sm: "text-lg",
    md: "text-2xl",
    lg: "text-3xl",
    xl: "text-4xl",
  };

  return (
    <div className="flex items-center gap-2.5 select-none">
      <div
        className={`${markSizes[size]} rounded-xl bg-gradient-to-br from-brand to-brand-dark flex items-center justify-center shadow-md shadow-brand/30 ring-1 ring-black/5`}
      >
        <TrendingUp className={`${iconSizes[size]} text-foreground`} strokeWidth={2.5} />
      </div>
      {showWordmark && (
        <span className={`${textSizes[size]} font-extrabold tracking-tight ${variant === "light" ? "text-foreground" : "text-white"}`}>
          Sube<span className="text-brand">Up</span>
        </span>
      )}
    </div>
  );
}