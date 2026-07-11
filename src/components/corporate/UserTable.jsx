import React from "react";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import moment from "moment";
import { MoreVertical, UserPlus, UserMinus, Wallet, ChevronLeft, ChevronRight, Download } from "lucide-react";

const ITEMS_PER_PAGE = 10;

export default function UserTable({ users, exportUsers, currentPage, totalPages, totalItems, onPageChange, onSendRequest, onRemove, onAddWallet }) {
  const exportToCSV = () => {
    const list = exportUsers || users;
    const headers = ["ID", "Name", "Email", "Phone", "City", "Device", "App Version", "Registered"];
    const csvRows = list.map((u) => [
      u.unique_id || u.id?.slice(-8),
      (u.full_name || "").replace(/,/g, ";"),
      (u.email || "").replace(/,/g, ";"),
      (u.phone || "").replace(/,/g, ";"),
      (u.city || "").replace(/,/g, ";"),
      u.device_type || "",
      u.app_version || "",
      moment(u.created_date).format("DD MMM 'YY hh:mm a"),
    ]);
    const csv = [headers, ...csvRows].map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `corporate_users_${moment().format("YYYYMMDD")}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <Card className="bg-card border-border overflow-hidden">
      <div className="flex items-center justify-between p-3 border-b border-border">
        <p className="text-sm font-semibold text-foreground">{totalItems} Users</p>
        <Button variant="outline" size="sm" onClick={exportToCSV} disabled={users.length === 0 && !exportUsers}>
          <Download className="w-4 h-4 mr-1" /> Export CSV
        </Button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-accent/5">
              <th className="p-3 text-left font-semibold text-muted-foreground">ID</th>
              <th className="p-3 text-center font-semibold text-muted-foreground">Profile</th>
              <th className="p-3 text-left font-semibold text-muted-foreground">Name</th>
              <th className="p-3 text-left font-semibold text-muted-foreground">Phone</th>
              <th className="p-3 text-left font-semibold text-muted-foreground">City</th>
              <th className="p-3 text-left font-semibold text-muted-foreground">App Version</th>
              <th className="p-3 text-left font-semibold text-muted-foreground">Registered</th>
              <th className="p-3 text-center font-semibold text-muted-foreground">Action</th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 ? (
              <tr><td colSpan={8} className="p-8 text-center text-muted-foreground">No users found</td></tr>
            ) : (
              users.map((user) => (
                <tr key={user.id} className="border-b border-border hover:bg-accent/5">
                  <td className="p-3 text-foreground font-mono text-xs">#{user.unique_id}</td>
                  <td className="p-3 text-center">
                    <Avatar className="w-8 h-8 mx-auto">
                      <AvatarImage src={user.profile_image} />
                      <AvatarFallback>{user.full_name?.[0]?.toUpperCase() || "U"}</AvatarFallback>
                    </Avatar>
                  </td>
                  <td className="p-3 text-foreground">{user.full_name || "N/A"}</td>
                  <td className="p-3 text-foreground">{user.phone || "—"}</td>
                  <td className="p-3 text-foreground">{user.city || "—"}</td>
                  <td className="p-3 text-foreground text-xs">{user.device_type ? `${user.device_type} - ${user.app_version || "—"}` : "—"}</td>
                  <td className="p-3 text-foreground text-xs">
                    {moment(user.created_date).format("DD MMM 'YY")}<br />
                    <span className="text-muted-foreground">{moment(user.created_date).format("hh:mm a")}</span>
                  </td>
                  <td className="p-3 text-center">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="outline" size="sm">Action <MoreVertical className="w-3 h-3 ml-1" /></Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        {!user.isMember ? (
                          <DropdownMenuItem onClick={() => onSendRequest(user)}>
                            <UserPlus className="w-3.5 h-3.5 mr-2" /> Send Request
                          </DropdownMenuItem>
                        ) : (
                          <DropdownMenuItem onClick={() => onRemove(user)} className="text-destructive">
                            <UserMinus className="w-3.5 h-3.5 mr-2" /> Remove
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuItem onClick={() => onAddWallet(user)}>
                          <Wallet className="w-3.5 h-3.5 mr-2" /> Add Wallet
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