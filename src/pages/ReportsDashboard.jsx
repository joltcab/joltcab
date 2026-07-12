import React from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent } from "@/components/ui/card";
import { BarChart3, Loader2 } from "lucide-react";
import GrowthReports from "@/components/admin/GrowthReports";

export default function ReportsDashboard() {
  const { data: rides = [], isLoading: ridesLoading } = useQuery({
    queryKey: ['reportsRides'],
    queryFn: () => base44.entities.Ride.list('-created_date', 500),
  });

  const { data: transactions = [], isLoading: txLoading } = useQuery({
    queryKey: ['reportsTransactions'],
    queryFn: () => base44.entities.Transaction.list('-created_date', 500),
  });

  const isLoading = ridesLoading || txLoading;

  return (
    <div className="min-h-screen bg-background">
      {/* Top bar */}
      <div className="border-b border-border bg-card">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-primary/15 rounded-xl flex items-center justify-center">
              <BarChart3 className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-foreground">Reports Dashboard</h1>
              <p className="text-sm text-muted-foreground mt-0.5">
                Weekly completed ride growth and total monthly platform earnings
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {isLoading ? (
          <Card>
            <CardContent className="p-16 flex flex-col items-center justify-center gap-3">
              <Loader2 className="w-8 h-8 text-primary animate-spin" />
              <p className="text-sm text-muted-foreground">Loading report data…</p>
            </CardContent>
          </Card>
        ) : (
          <GrowthReports rides={rides} transactions={transactions} />
        )}
      </div>
    </div>
  );
}