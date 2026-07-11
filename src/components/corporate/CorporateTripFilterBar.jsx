import React from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Filter, ArrowUpDown } from "lucide-react";

export default function CorporateTripFilterBar({
  sortField, setSortField, sortOrder, setSortOrder,
  searchField, setSearchField, searchValue, setSearchValue,
  startDate, setStartDate, endDate, setEndDate, onApply,
}) {
  return (
    <Card className="p-4 mb-4 bg-card border-border">
      <div className="flex flex-col lg:flex-row gap-3">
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

        {/* Search */}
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

        {/* Date Range */}
        <div className="flex gap-2 items-center">
          <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="w-40" />
          <span className="text-muted-foreground">-</span>
          <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="w-40" />
        </div>

        <Button onClick={onApply} className="bg-brand hover:bg-brand-dark">
          <Filter className="w-4 h-4 mr-1" /> Apply
        </Button>
      </div>
    </Card>
  );
}