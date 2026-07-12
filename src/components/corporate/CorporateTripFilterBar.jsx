import React from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Filter, ArrowUpDown, RotateCcw } from "lucide-react";

export default function CorporateTripFilterBar({
  sortField, setSortField, sortOrder, setSortOrder,
  searchField, setSearchField, searchValue, setSearchValue,
  driverName, setDriverName,
  statusFilter, setStatusFilter,
  startDate, setStartDate, endDate, setEndDate,
  onApply, onReset,
}) {
  return (
    <Card className="p-4 mb-4 bg-card border-border">
      <div className="flex flex-col gap-3">
        {/* Row 1: Quick filters — Status, Driver name, Date range */}
        <div className="flex flex-col lg:flex-row gap-2 lg:items-center">
          {/* Status */}
          <div className="flex items-center gap-1">
            <Filter className="w-4 h-4 text-muted-foreground shrink-0" />
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-40"><SelectValue placeholder="All Statuses" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="requested">Waiting</SelectItem>
                <SelectItem value="negotiating">Negotiating</SelectItem>
                <SelectItem value="accepted">Accepted</SelectItem>
                <SelectItem value="in_progress">Started</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
                <SelectItem value="emergency">Emergency</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Driver name search (dedicated) */}
          <div className="flex-1 relative min-w-[180px]">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-muted-foreground" />
            <Input
              value={driverName}
              onChange={(e) => setDriverName(e.target.value)}
              placeholder="Search driver name..."
              className="pl-10"
            />
          </div>

          {/* Date range */}
          <div className="flex gap-2 items-center">
            <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="w-40" />
            <span className="text-muted-foreground">-</span>
            <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="w-40" />
          </div>
        </div>

        {/* Row 2: Sort, user search, actions */}
        <div className="flex flex-col lg:flex-row gap-2 lg:items-center">
          {/* Sort */}
          <div className="flex gap-2">
            <div className="flex items-center gap-1">
              <ArrowUpDown className="w-4 h-4 text-muted-foreground" />
              <Select value={sortField} onValueChange={setSortField}>
                <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="id">Sort: ID</SelectItem>
                  <SelectItem value="passenger_email">Sort: User</SelectItem>
                  <SelectItem value="driver_email">Sort: Provider</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Select value={sortOrder} onValueChange={setSortOrder}>
              <SelectTrigger className="w-28"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="asc">Ascending</SelectItem>
                <SelectItem value="desc">Descending</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* User search */}
          <div className="flex gap-2 flex-1">
            <Select value={searchField} onValueChange={setSearchField}>
              <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="passenger_email">User Name</SelectItem>
                <SelectItem value="driver_email">Provider Name</SelectItem>
              </SelectContent>
            </Select>
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-muted-foreground" />
              <Input value={searchValue} onChange={(e) => setSearchValue(e.target.value)} placeholder="Search..." className="pl-10" />
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2">
            <Button variant="outline" onClick={onReset} title="Clear all filters">
              <RotateCcw className="w-4 h-4 mr-1" /> Clear
            </Button>
            <Button onClick={onApply} className="bg-brand hover:bg-brand-dark">
              <Filter className="w-4 h-4 mr-1" /> Apply
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
}