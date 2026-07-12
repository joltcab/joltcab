import React, { useState, useEffect, useMemo, useCallback } from "react";
import { base44 } from "@/api/base44Client";
import { createPageUrl } from "@/utils";
import DashboardHeader from "@/components/shared/DashboardHeader";
import AIChat from "@/components/AIChat";
import CorporateSidebar from "@/components/corporate/CorporateSidebar";
import CorporateTripFilterBar from "@/components/corporate/CorporateTripFilterBar";
import CorporateTripTable from "@/components/corporate/CorporateTripTable";
import { useToast } from "@/components/ui/use-toast";
import moment from "moment";
import { Loader2, ListChecks } from "lucide-react";

const ITEMS_PER_PAGE = 10;

export default function CorporateTrips() {
  const [user, setUser] = useState(null);
  const [trips, setTrips] = useState([]);
  const [nameMap, setNameMap] = useState({});
  const [driverMap, setDriverMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [sortField, setSortField] = useState("id");
  const [sortOrder, setSortOrder] = useState("desc");
  const [searchField, setSearchField] = useState("passenger_email");
  const [searchValue, setSearchValue] = useState("");
  const [driverName, setDriverName] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [appliedFilters, setAppliedFilters] = useState({});
  const [currentPage, setCurrentPage] = useState(1);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { toast } = useToast();

  useEffect(() => { loadUser(); }, []);

  const loadUser = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);
    } catch {
      window.location.href = createPageUrl("UniversalLogin");
    }
  };

  const fetchData = useCallback(async () => {
    if (!user) return;
    try {
      setLoading(true);
      const rides = await base44.entities.Ride.filter({
        dispatcher_email: user.email,
      }, "-created_date", 200);
      setTrips(rides);

      // Build passenger + driver name lookups
      const passengerEmails = [...new Set(rides.map(r => r.passenger_email).filter(Boolean))];
      const driverEmails = [...new Set(rides.map(r => r.driver_email).filter(Boolean))];

      if (passengerEmails.length) {
        try {
          const { data } = await base44.functions.invoke("listCorporateUsers", {});
          if (data?.success) {
            const map = {};
            data.users.forEach(u => { if (passengerEmails.includes(u.email)) map[u.email] = u.full_name || u.email; });
            setNameMap(map);
          }
        } catch (e) { /* non-critical */ }
      }

      if (driverEmails.length) {
        try {
          const drivers = await base44.entities.User.filter({ email: { $in: driverEmails } });
          const dmap = {};
          drivers.forEach(d => { dmap[d.email] = d.full_name || d.email; });
          setDriverMap(dmap);
        } catch (e) { /* non-critical */ }
      }
    } catch (err) {
      toast({ title: "Error", description: "Failed to load trips", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [user, toast]);

  useEffect(() => { if (user) fetchData(); }, [user, fetchData]);

  const filteredTrips = useMemo(() => {
    let result = [...trips];
    const { searchField: sf, searchValue: sv, driverName: dn, statusFilter: st, startDate: sd, endDate: ed, sortField: sortF, sortOrder: sortO } = appliedFilters;

    if (st && st !== "all") {
      result = result.filter(t => t.status === st);
    }
    if (dn) {
      const val = dn.toLowerCase();
      result = result.filter(t => {
        const email = t.driver_email || "";
        const name = driverMap[email] || email;
        return name.toLowerCase().includes(val) || email.toLowerCase().includes(val);
      });
    }
    if (sv) {
      const val = sv.toLowerCase();
      result = result.filter(t => {
        const email = t[sf] || "";
        const name = sf === "passenger_email" ? (nameMap[email] || email) : (driverMap[email] || email);
        return name.toLowerCase().includes(val) || email.toLowerCase().includes(val);
      });
    }
    if (sd) result = result.filter(t => {
      const d = t.scheduled_date || t.created_date;
      return d && !moment(d).isBefore(moment(sd), "day");
    });
    if (ed) result = result.filter(t => {
      const d = t.scheduled_date || t.created_date;
      return d && !moment(d).isAfter(moment(ed), "day");
    });

    result.sort((a, b) => {
      let cmp;
      if (sortF === "passenger_email") {
        cmp = (nameMap[a.passenger_email] || a.passenger_email || "").localeCompare(nameMap[b.passenger_email] || b.passenger_email || "");
      } else if (sortF === "driver_email") {
        cmp = (driverMap[a.driver_email] || a.driver_email || "").localeCompare(driverMap[b.driver_email] || b.driver_email || "");
      } else {
        cmp = (a.id || "").localeCompare(b.id || "");
      }
      return sortO === "asc" ? cmp : -cmp;
    });

    return result;
  }, [trips, nameMap, driverMap, appliedFilters]);

  const totalPages = Math.ceil(filteredTrips.length / ITEMS_PER_PAGE);
  const paginatedTrips = filteredTrips.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  const handleApplyFilter = () => {
    setAppliedFilters({ searchField, searchValue, driverName, statusFilter, startDate, endDate, sortField, sortOrder });
    setCurrentPage(1);
  };

  const handleResetFilter = () => {
    setSearchField("passenger_email");
    setSearchValue("");
    setDriverName("");
    setStatusFilter("all");
    setStartDate("");
    setEndDate("");
    setSortField("id");
    setSortOrder("desc");
    setAppliedFilters({});
    setCurrentPage(1);
  };

  const handleCancel = async (trip) => {
    if (!window.confirm("Cancel this trip request?")) return;
    try {
      await base44.entities.Ride.update(trip.id, { status: "cancelled" });
      toast({ title: "Trip Cancelled", description: "The trip request has been cancelled." });
      fetchData();
    } catch (err) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  };

  const handleViewMap = (trip) => {
    window.location.href = `${createPageUrl("CorporateTripMap")}?ride_id=${trip.id}`;
  };

  const handleViewInvoice = (trip) => {
    window.location.href = `${createPageUrl("RideDetail")}?ride_id=${trip.id}`;
  };

  const handleViewUser = (trip) => {
    window.location.href = `${createPageUrl("CorporateUsers")}?email=${encodeURIComponent(trip.passenger_email)}`;
  };

  const handleViewProvider = (trip) => {
    window.location.href = `${createPageUrl("CorporateUsers")}?email=${encodeURIComponent(trip.driver_email)}`;
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-brand" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <DashboardHeader sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} title="Trip Requests" user={user} />

      <div className="flex-1 flex">
        <CorporateSidebar user={user} sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

        <div className="flex-1 p-6 space-y-4 overflow-x-auto">
          <div>
            <h2 className="text-3xl font-extrabold text-foreground flex items-center gap-2">
              <ListChecks className="w-7 h-7 text-brand" /> Trip Requests
            </h2>
            <p className="text-muted-foreground mt-1">All corporate ride requests and their status</p>
          </div>

          <CorporateTripFilterBar
            sortField={sortField} setSortField={setSortField}
            sortOrder={sortOrder} setSortOrder={setSortOrder}
            searchField={searchField} setSearchField={setSearchField}
            searchValue={searchValue} setSearchValue={setSearchValue}
            driverName={driverName} setDriverName={setDriverName}
            statusFilter={statusFilter} setStatusFilter={setStatusFilter}
            startDate={startDate} setStartDate={setStartDate}
            endDate={endDate} setEndDate={setEndDate}
            onApply={handleApplyFilter}
            onReset={handleResetFilter}
          />

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-brand" />
            </div>
          ) : (
            <CorporateTripTable
              trips={paginatedTrips}
              nameMap={nameMap}
              driverMap={driverMap}
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={filteredTrips.length}
              onPageChange={setCurrentPage}
              onViewMap={handleViewMap}
              onViewInvoice={handleViewInvoice}
              onViewUser={handleViewUser}
              onViewProvider={handleViewProvider}
              onCancel={handleCancel}
            />
          )}
        </div>
      </div>

      <AIChat role="corporate" />
    </div>
  );
}