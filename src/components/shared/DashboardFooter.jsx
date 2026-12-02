import React from "react";
import { Shield, HelpCircle, FileText } from "lucide-react";
import { Link } from "react-router-dom";

export default function DashboardFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-card border-t border-border relative mt-auto">
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-brand to-transparent opacity-50" />
      <div className="px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-brand" />
            <p className="text-xs text-muted-foreground">
              © {year} JoltCab Dashboard · Secure Platform
            </p>
          </div>

          <div className="flex items-center gap-4">
            <Link to="/Support" className="flex items-center gap-1 text-xs text-muted-foreground hover:text-brand transition-colors">
              <HelpCircle className="w-3.5 h-3.5" /> Support
            </Link>
            <span className="text-xs text-muted-foreground hover:text-brand transition-colors flex items-center gap-1 cursor-pointer">
              <FileText className="w-3.5 h-3.5" /> Terms
            </span>
            <span className="text-xs text-muted-foreground">
              v2.0.0
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}