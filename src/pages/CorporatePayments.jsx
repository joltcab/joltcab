import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { createPageUrl } from "@/utils";
import DashboardHeader from "@/components/shared/DashboardHeader";
import CorporateSidebar from "@/components/corporate/CorporateSidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, DollarSign, TrendingUp, Receipt, CreditCard } from "lucide-react";
import moment from "moment";

export default function CorporatePayments() {
  const [user, setUser] = useState(null);
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => { loadUser(); }, []);

  const loadUser = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);
    } catch {
      window.location.href = createPageUrl("UniversalLogin");
    }
  };

  useEffect(() => {
    if (!user) return;
    const fetchInvoices = async () => {
      try {
        const data = await base44.entities.Invoice.filter({ user_email: user.email }, "-created_date", 50);
        setInvoices(data);
      } catch (err) {
        console.error("Invoice fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchInvoices();
  }, [user]);

  const totalPaid = invoices.filter(i => i.status === "paid").reduce((sum, i) => sum + (i.amount || 0), 0);
  const totalPending = invoices.filter(i => i.status === "pending").reduce((sum, i) => sum + (i.amount || 0), 0);

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-brand" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <DashboardHeader sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} title="Payments" user={user} />

      <div className="flex-1 flex">
        <CorporateSidebar user={user} sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

        <div className="flex-1 p-6 space-y-4">
          <div>
            <h2 className="text-3xl font-extrabold text-foreground flex items-center gap-2">
              <DollarSign className="w-7 h-7 text-brand" /> Payments
            </h2>
            <p className="text-muted-foreground mt-1">Invoices and payment history</p>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="bg-card border-border">
              <CardContent className="p-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-green-500/15 flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-green-500" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Total Paid</p>
                  <p className="text-lg font-bold text-foreground">${totalPaid.toFixed(2)}</p>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-card border-border">
              <CardContent className="p-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-yellow-500/15 flex items-center justify-center">
                  <Receipt className="w-5 h-5 text-yellow-500" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Pending</p>
                  <p className="text-lg font-bold text-foreground">${totalPending.toFixed(2)}</p>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-card border-border">
              <CardContent className="p-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-brand/15 flex items-center justify-center">
                  <CreditCard className="w-5 h-5 text-brand" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Total Invoices</p>
                  <p className="text-lg font-bold text-foreground">{invoices.length}</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Invoices Table */}
          <Card className="bg-card border-border overflow-hidden">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Invoice History</CardTitle>
            </CardHeader>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-accent/5">
                    <th className="p-3 text-left font-semibold text-muted-foreground">Invoice #</th>
                    <th className="p-3 text-left font-semibold text-muted-foreground">Period</th>
                    <th className="p-3 text-left font-semibold text-muted-foreground">Amount</th>
                    <th className="p-3 text-left font-semibold text-muted-foreground">Trips</th>
                    <th className="p-3 text-left font-semibold text-muted-foreground">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr><td colSpan={5} className="p-8 text-center"><Loader2 className="w-6 h-6 animate-spin text-brand mx-auto" /></td></tr>
                  ) : invoices.length === 0 ? (
                    <tr><td colSpan={5} className="p-8 text-center text-muted-foreground">No invoices found</td></tr>
                  ) : (
                    invoices.map((inv) => (
                      <tr key={inv.id} className="border-b border-border hover:bg-accent/5">
                        <td className="p-3 text-foreground font-mono text-xs">{inv.invoice_number || inv.id.slice(-8)}</td>
                        <td className="p-3 text-foreground text-xs">
                          {inv.billing_period_start ? moment(inv.billing_period_start).format("DD MMM 'YY") : "—"}
                          {inv.billing_period_end && <> - {moment(inv.billing_period_end).format("DD MMM 'YY")}</>}
                        </td>
                        <td className="p-3 text-foreground font-semibold">${(inv.amount || 0).toFixed(2)}</td>
                        <td className="p-3 text-foreground">{inv.total_trips || 0}</td>
                        <td className="p-3">
                          <Badge variant={inv.status === "paid" ? "default" : inv.status === "overdue" ? "destructive" : "secondary"}
                            className={inv.status === "paid" ? "bg-green-500 text-white" : ""}>
                            {inv.status ? inv.status.charAt(0).toUpperCase() + inv.status.slice(1) : "—"}
                          </Badge>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}