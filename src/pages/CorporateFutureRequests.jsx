import React, { useState, useEffect, useMemo, useCallback } from "react";
import { base44 } from "@/api/base44Client";
import { createPageUrl } from "@/utils";
import DashboardHeader from "@/components/shared/DashboardHeader";
import AIChat from "@/components/AIChat";
import FutureTripFilterBar from "@/components/corporate/FutureTripFilterBar";
import FutureTripTable from "@/components/corporate/FutureTripTable";
import CorporateSidebar from "@/components/corporate/CorporateSidebar";
import { useToast } from "@/components/ui/use-toast";
import moment from "moment";
import { Loader2, CalendarClock } from "lucide-react";

const ITEMS_PER_PAGE = 10;
const FUTURE_STATUSES = ["requested", "negotiating", "accepted"];

export default function CorporateFutureRequests() {
  const [user, setUser] = useState(null);
  const [trips, setTrips] = useState([]);
  const [nameMap, setNameMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [sortField, setSortField] = useState("created_date");
  const [sortOrder, setSortOrder] = useState("desc");
  const [searchValue, setSearchValue] = useState("");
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
        status: { $in: FUTURE_STATUSES },
      }, "-created_date", 200);
      setTrips(rides);

      // Build passenger name lookup
      const emails = [...new Set(rides.map(r => r.passenger_email).filter(Boolean))];
      if (emails.length) {
        const { data } = await base44.functions.invoke("listCorporateUsers", {});
        if (data?.success) {
          const map = {};
          data.users.forEach(u => { if (emails.includes(u.email)) map[u.email] = u.full_name || u.email; });
          setNameMap(map);
        }
      }
    } catch (err) {
      toast({ title: "Error", description: "Failed to load future requests", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [user, toast]);

  useEffect(() => { if (user) fetchData(); }, [user, fetchData]);

  const filteredTrips = useMemo(() => {
    let result = [...trips];
    const { searchValue: sv, startDate: sd, endDate: ed, sortField: sf, sortOrder: so } = appliedFilters;

    if (sv) {
      const val = sv.toLowerCase();
      result = result.filter(t =>
        (nameMap[t.passenger_email] || t.passenger_email || "").toLowerCase().includes(val)
      );
    }
    if (sd) result = result.filter(t => t.scheduled_date && !moment(t.scheduled_date).isBefore(moment(sd), "day"));
    if (ed) result = result.filter(t => t.scheduled_date && !moment(t.scheduled_date).isAfter(moment(ed), "day"));

    result.sort((a, b) => {
      let cmp;
      if (sf === "passenger_email") {
        cmp = (nameMap[a.passenger_email] || a.passenger_email || "").localeCompare(nameMap[b.passenger_email] || b.passenger_email || "");
      } else {
        cmp = (a.created_date || "").localeCompare(b.created_date || "");
      }
      return so === "asc" ? cmp : -cmp;
    });

    return result;
  }, [trips, nameMap, appliedFilters]);

  const totalPages = Math.ceil(filteredTrips.length / ITEMS_PER_PAGE);
  const paginatedTrips = filteredTrips.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  const handleApplyFilter = () => {
    setAppliedFilters({ searchValue, startDate, endDate, sortField, sortOrder });
    setCurrentPage(1);
  };

  const handleCancel = async (trip) => {
    if (!window.confirm("Cancel this future trip request?")) return;
    try {
      await base44.entities.Ride.update(trip.id, { status: "cancelled" });
      toast({ title: "Trip Cancelled", description: "The future request has been cancelled." });
      fetchData();
    } catch (err) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  };

  const handleViewUser = (trip) => {
    window.location.href = `${createPageUrl("CorporateUsers")}?email=${encodeURIComponent(trip.passenger_email)}`;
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
      <DashboardHeader sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} title="Future Requests" user={user} />

      <div className="flex-1 flex">
        <CorporateSidebar user={user} sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

        <div className="p-6 space-y-4">
        <div>
          <h2 className="text-3xl font-extrabold text-foreground flex items-center gap-2">
            <CalendarClock className="w-7 h-7 text-brand" /> Future Requests
          </h2>
          <p className="text-muted-foreground mt-1">Scheduled and upcoming ride requests</p>
        </div>

        <FutureTripFilterBar
          sortField={sortField} setSortField={setSortField}
          sortOrder={sortOrder} setSortOrder={setSortOrder}
          searchValue={searchValue} setSearchValue={setSearchValue}
          startDate={startDate} setStartDate={setStartDate}
          endDate={endDate} setEndDate={setEndDate}
          onApply={handleApplyFilter}
        />

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-brand" />
          </div>
        ) : (
          <FutureTripTable
            trips={paginatedTrips}
            nameMap={nameMap}
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={filteredTrips.length}
            onPageChange={setCurrentPage}
            onViewUser={handleViewUser}
            onCancel={handleCancel}
          />
        )}
      </div>

      </div>

      <AIChat role="corporate" />
    </div>
  );
}