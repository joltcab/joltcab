import React from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Filter } from "lucide-react";

export default function UserFilterBar({
  searchItem, setSearchItem, searchValue, setSearchValue,
  startDate, setStartDate, endDate, setEndDate, onApply,
}) {
  return (
    <Card className="p-4 mb-4 bg-card border-border">
      <div className="flex flex-col md:flex-row gap-3">
        <div className="flex gap-2 flex-1">
          <Select value={searchItem} onValueChange={setSearchItem}>
            <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="full_name">Name</SelectItem>
              <SelectItem value="email">Email</SelectItem>
              <SelectItem value="city">City</SelectItem>
              <SelectItem value="phone">Phone</SelectItem>
            </SelectContent>
          </Select>
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-muted-foreground" />
            <Input value={searchValue} onChange={(e) => setSearchValue(e.target.value)} placeholder="Search..." className="pl-10" />
          </div>
        </div>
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