import React from "react";

const LOGO_URL = "https://media.base44.com/images/public/68f7eae9d9887c2ac98e6d49/03f6f8061_generated_image.png";

export default function SubeUpLogo({ size = "md", variant = "light", showWordmark = true }) {
  const markSizes = {
    sm: "h-8 w-8",
    md: "h-11 w-11",
    lg: "h-14 w-14",
    xl: "h-20 w-20",
  };
  const textSizes = {
    sm: "text-lg",
    md: "text-2xl",
    lg: "text-3xl",
    xl: "text-4xl",
  };

  return (
    <div className="flex items-center gap-2.5 select-none">
      <img
        src={LOGO_URL}
        alt="SubeUp"
        className={`${markSizes[size]} rounded-xl object-cover shadow-md shadow-brand/30 ring-1 ring-black/5`}
      />
      {showWordmark && (
        <span className={`${textSizes[size]} font-extrabold tracking-tight ${variant === "light" ? "text-foreground" : "text-white"}`}>
          Sube<span className="text-brand">Up</span>
        </span>
      )}
    </div>
  );
}