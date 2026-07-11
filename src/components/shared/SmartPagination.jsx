import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";

/**
 * Smart pagination with ellipsis dots and "Go to page" input.
 * Mirrors the legacy EJS pagination behaviour.
 */
export default function SmartPagination({ currentPage, totalPages, totalItems, itemsPerPage, onPageChange }) {
  const [gotoValue, setGotoValue] = useState("");

  if (totalPages <= 1) return null;

  // Build page list with ellipsis
  const pages = [];
  const push = (p) => pages.push({ type: "page", value: p });
  const dot = (key) => pages.push({ type: "dots", key });

  if (totalPages <= 5) {
    for (let i = 1; i <= totalPages; i++) push(i);
  } else {
    push(1);

    // Determine the visible window around the current page.
    // Near the start/end we show a wider window (matches legacy pagination).
    let start, end;
    if (currentPage <= 3) {
      // Near start: show pages 2-4, no left dots
      start = 2;
      end = 4;
    } else if (currentPage >= totalPages - 2) {
      // Near end: show last-3 to last-1, no right dots
      start = totalPages - 3;
      end = totalPages - 1;
    } else {
      // Middle: show current-1 to current+1 with dots on both sides
      dot("left");
      start = currentPage - 1;
      end = currentPage + 1;
    }

    for (let i = start; i <= end; i++) push(i);

    if (currentPage < totalPages - 2) dot("right");
    push(totalPages);
  }

  const handleGoto = () => {
    const num = parseInt(gotoValue, 10);
    if (!isNaN(num) && num >= 1 && num <= totalPages) {
      onPageChange(num);
      setGotoValue("");
    }
  };

  const start = ((currentPage - 1) * itemsPerPage) + 1;
  const end = Math.min(currentPage * itemsPerPage, totalItems);

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3 border-t border-border">
      <p className="text-xs text-muted-foreground">
        Showing {start} to {end} of {totalItems}
      </p>

      <div className="flex items-center gap-1">
        <Button variant="outline" size="icon" disabled={currentPage === 1} onClick={() => onPageChange(currentPage - 1)}>
          <ChevronLeft className="w-4 h-4" />
        </Button>

        {pages.map((item) =>
          item.type === "dots" ? (
            <span key={item.key} className="px-2 text-muted-foreground text-sm">…</span>
          ) : (
            <Button
              key={item.value}
              variant={item.value === currentPage ? "default" : "outline"}
              size="sm"
              onClick={() => onPageChange(item.value)}
              className={item.value === currentPage ? "bg-brand hover:bg-brand-dark" : ""}
            >
              {item.value}
            </Button>
          )
        )}

        <Button variant="outline" size="icon" disabled={currentPage === totalPages} onClick={() => onPageChange(currentPage + 1)}>
          <ChevronRight className="w-4 h-4" />
        </Button>

        <div className="flex items-center gap-1 ml-2">
          <input
            type="text"
            value={gotoValue}
            onChange={(e) => setGotoValue(e.target.value.replace(/[^0-9]/g, ""))}
            onKeyDown={(e) => e.key === "Enter" && handleGoto()}
            placeholder="Go to"
            className="w-16 h-8 px-2 text-sm rounded-md border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
          />
          <Button variant="outline" size="sm" onClick={handleGoto} disabled={!gotoValue}>
            Go
          </Button>
        </div>
      </div>
    </div>
  );
}