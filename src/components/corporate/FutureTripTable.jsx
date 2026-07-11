import React from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import moment from "moment";
import { MoreVertical, Eye, Ban, ChevronLeft, ChevronRight, CalendarClock } from "lucide-react";

const ITEMS_PER_PAGE = 10;

export default function FutureTripTable({ trips, nameMap, currentPage, totalPages, totalItems, onPageChange, onViewUser, onCancel }) {
  return (
    <Card className="bg-card border-border overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-accent/5">
              <th className="p-3 text-left font-semibold text-muted-foreground">ID</th>
              <th className="p-3 text-left font-semibold text-muted-foreground">User</th>
              <th className="p-3 text-left font-semibold text-muted-foreground">Date & Time</th>
              <th className="p-3 text-left font-semibold text-muted-foreground">Pickup</th>
              <th className="p-3 text-left font-semibold text-muted-foreground">Destination</th>
              <th className="p-3 text-left font-semibold text-muted-foreground">Payment</th>
              <th className="p-3 text-center font-semibold text-muted-foreground">Action</th>
            </tr>
          </thead>
          <tbody>
            {trips.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-8 text-center text-muted-foreground">
                  <CalendarClock className="w-8 h-8 mx-auto mb-2 opacity-30" />
                  No future requests found
                </td>
              </tr>
            ) : (
              trips.map((trip) => (
                <tr key={trip.id} className="border-b border-border hover:bg-accent/5">
                  <td className="p-3 text-foreground font-mono text-xs">#{trip.id.slice(-6).toUpperCase()}</td>
                  <td className="p-3 text-foreground">{nameMap[trip.passenger_email] || trip.passenger_email}</td>
                  <td className="p-3 text-foreground text-xs">
                    {trip.scheduled_date ? moment(trip.scheduled_date).format("DD MMM 'YY") : "—"}
                    {trip.scheduled_time && (
                      <><br /><span className="text-muted-foreground">{moment(trip.scheduled_time, "HH:mm").format("hh:mm a")}</span></>
                    )}
                  </td>
                  <td className="p-3 text-foreground text-xs max-w-[180px] truncate">{trip.pickup_location || "—"}</td>
                  <td className="p-3 text-foreground text-xs max-w-[180px] truncate">{trip.dropoff_location || "—"}</td>
                  <td className="p-3">
                    <Badge variant={trip.payment_method === "cash" ? "secondary" : "default"}
                      className={trip.payment_method === "card" ? "bg-brand text-brand-foreground" : ""}>
                      {trip.payment_method ? trip.payment_method.charAt(0).toUpperCase() + trip.payment_method.slice(1) : "—"}
                    </Badge>
                  </td>
                  <td className="p-3 text-center">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="outline" size="sm">Action <MoreVertical className="w-3 h-3 ml-1" /></Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => onViewUser(trip)}>
                          <Eye className="w-3.5 h-3.5 mr-2" /> User Detail
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => onCancel(trip)} className="text-destructive">
                          <Ban className="w-3.5 h-3.5 mr-2" /> Cancel
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              ))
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