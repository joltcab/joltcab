import React from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import moment from "moment";
import { MoreVertical, Eye, Ban, MapPin, FileText, User as UserIcon, Car, ChevronLeft, ChevronRight, ListChecks } from "lucide-react";

const ITEMS_PER_PAGE = 10;

const STATUS_VARIANT = {
  requested: "secondary",
  negotiating: "secondary",
  accepted: "default",
  in_progress: "default",
  completed: "default",
  cancelled: "destructive",
  emergency: "destructive",
};

const STATUS_LABEL = {
  requested: "Waiting",
  negotiating: "Negotiating",
  accepted: "Accepted",
  in_progress: "Started",
  completed: "Completed",
  cancelled: "Cancelled",
  emergency: "Emergency",
};

export default function CorporateTripTable({
  trips, nameMap, driverMap,
  currentPage, totalPages, totalItems, onPageChange,
  onViewMap, onViewInvoice, onViewUser, onViewProvider, onCancel,
}) {
  return (
    <Card className="bg-card border-border overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-accent/5">
              <th className="p-3 text-left font-semibold text-muted-foreground">ID</th>
              <th className="p-3 text-left font-semibold text-muted-foreground">User</th>
              <th className="p-3 text-left font-semibold text-muted-foreground">Provider</th>
              <th className="p-3 text-left font-semibold text-muted-foreground">Date & Time</th>
              <th className="p-3 text-left font-semibold text-muted-foreground">Status</th>
              <th className="p-3 text-left font-semibold text-muted-foreground">Amount</th>
              <th className="p-3 text-left font-semibold text-muted-foreground">Payment</th>
              <th className="p-3 text-left font-semibold text-muted-foreground">Pay Status</th>
              <th className="p-3 text-center font-semibold text-muted-foreground">Action</th>
            </tr>
          </thead>
          <tbody>
            {trips.length === 0 ? (
              <tr>
                <td colSpan={9} className="p-8 text-center text-muted-foreground">
                  <ListChecks className="w-8 h-8 mx-auto mb-2 opacity-30" />
                  No trips found
                </td>
              </tr>
            ) : (
              trips.map((trip) => {
                const isCompleted = trip.status === "completed";
                const isCancelled = trip.status === "cancelled";
                const canCancel = !isCompleted && !isCancelled && trip.status !== "in_progress";
                const amount = trip.agreed_price || trip.passenger_offer || 0;
                return (
                  <tr key={trip.id} className="border-b border-border hover:bg-accent/5">
                    <td className="p-3 text-foreground font-mono text-xs">#{trip.id.slice(-6).toUpperCase()}</td>
                    <td className="p-3 text-foreground">{nameMap[trip.passenger_email] || trip.passenger_email || "—"}</td>
                    <td className="p-3 text-foreground">{trip.driver_email ? (driverMap[trip.driver_email] || trip.driver_email) : "—"}</td>
                    <td className="p-3 text-foreground text-xs">
                      {trip.scheduled_date ? moment(trip.scheduled_date).format("DD MMM 'YY") : moment(trip.created_date).format("DD MMM 'YY")}
                      {trip.scheduled_time && (
                        <><br /><span className="text-muted-foreground">{moment(trip.scheduled_time, "HH:mm").format("hh:mm a")}</span></>
                      )}
                    </td>
                    <td className="p-3">
                      <Badge variant={STATUS_VARIANT[trip.status] || "secondary"}
                        className={trip.status === "completed" ? "bg-green-600 text-white" : trip.status === "in_progress" || trip.status === "accepted" ? "bg-brand text-brand-foreground" : ""}>
                        {STATUS_LABEL[trip.status] || trip.status}
                      </Badge>
                    </td>
                    <td className="p-3 text-foreground font-semibold">${Number(amount).toFixed(2)}</td>
                    <td className="p-3">
                      <Badge variant={trip.payment_method === "cash" ? "secondary" : "default"}
                        className={trip.payment_method === "card" ? "bg-brand text-brand-foreground" : ""}>
                        {trip.payment_method ? trip.payment_method.charAt(0).toUpperCase() + trip.payment_method.slice(1) : "—"}
                      </Badge>
                    </td>
                    <td className="p-3">
                      {isCompleted ? (
                        <Badge className="bg-green-600 text-white">Paid</Badge>
                      ) : isCancelled ? (
                        <Badge variant="destructive">N/A</Badge>
                      ) : (
                        <Badge variant="outline" className="border-yellow-500 text-yellow-600">Pending</Badge>
                      )}
                    </td>
                    <td className="p-3 text-center">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="outline" size="sm">Action <MoreVertical className="w-3 h-3 ml-1" /></Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => onViewMap(trip)}>
                            <MapPin className="w-3.5 h-3.5 mr-2" /> View Map
                          </DropdownMenuItem>
                          {(isCompleted || (isCancelled && amount > 0)) && (
                            <DropdownMenuItem onClick={() => onViewInvoice(trip)}>
                              <FileText className="w-3.5 h-3.5 mr-2" /> View Invoice
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuItem onClick={() => onViewUser(trip)}>
                            <UserIcon className="w-3.5 h-3.5 mr-2" /> User Detail
                          </DropdownMenuItem>
                          {trip.driver_email && (
                            <DropdownMenuItem onClick={() => onViewProvider(trip)}>
                              <Car className="w-3.5 h-3.5 mr-2" /> Provider Detail
                            </DropdownMenuItem>
                          )}
                          {canCancel && (
                            <DropdownMenuItem onClick={() => onCancel(trip)} className="text-destructive">
                              <Ban className="w-3.5 h-3.5 mr-2" /> Cancel
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between p-3 border-t border-border">
          <p className="text-xs text-muted-foreground">
            Showing {((currentPage - 1) * ITEMS_PER_PAGE) + 1} to {Math.min(currentPage * ITEMS_PER_PAGE, totalItems)} of {totalItems}
          </p>
          <div className="flex gap-1">
            <Button variant="outline" size="icon" disabled={currentPage === 1} onClick={() => onPageChange(currentPage - 1)}>
              <ChevronLeft className="w-4 h-4" />
            </Button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <Button key={page} variant={page === currentPage ? "default" : "outline"} size="sm"
                onClick={() => onPageChange(page)}
                className={page === currentPage ? "bg-brand hover:bg-brand-dark" : ""}>
                {page}
              </Button>
            ))}
            <Button variant="outline" size="icon" disabled={currentPage === totalPages} onClick={() => onPageChange(currentPage + 1)}>
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}
    </Card>
  );
}