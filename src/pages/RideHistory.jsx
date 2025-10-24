import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "@/components/i18n/useTranslation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  MapPin,
  Calendar,
  DollarSign,
  FileText,
  X,
  Download,
  Filter,
  ChevronDown,
  Eye,
  XCircle,
  Clock,
  CheckCircle,
  AlertCircle,
  ArrowUpDown,
  Search,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { format } from "date-fns";
import { createPageUrl } from "@/utils";

export default function RideHistory() {
  const { t } = useTranslation();
  const [user, setUser] = useState(null);
  const [cancellingRide, setCancellingRide] = useState(null);

  // Filtros
  const [sortField, setSortField] = useState("created_date");
  const [sortOrder, setSortOrder] = useState("-1"); // -1 = DESC, 1 = ASC
  const [searchField, setSearchField] = useState("id");
  const [searchValue, setSearchValue] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  // Estado de filtros aplicados
  const [appliedFilters, setAppliedFilters] = useState({
    sortField: "created_date",
    sortOrder: "-1",
    searchField: "id",
    searchValue: "",
    startDate: "",
    endDate: "",
  });

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);
    } catch (error) {
      console.error("Error loading user");
    }
  };

  // Fetch rides con auto-refresh cada 5 segundos
  const { data: rides = [], isLoading } = useQuery({
    queryKey: ["rides", user?.email, appliedFilters],
    queryFn: async () => {
      let allRides = await base44.entities.Ride.filter(
        { passenger_email: user.email },
        `-${appliedFilters.sortField}`,
        1000
      );

      // Aplicar filtros
      if (appliedFilters.searchValue) {
        allRides = allRides.filter((ride) => {
          if (appliedFilters.searchField === "id") {
            return ride.id.toLowerCase().includes(appliedFilters.searchValue.toLowerCase());
          } else if (appliedFilters.searchField === "driver") {
            return ride.driver_email?.toLowerCase().includes(appliedFilters.searchValue.toLowerCase());
          }
          return true;
        });
      }

      // Filtro por fechas
      if (appliedFilters.startDate) {
        allRides = allRides.filter((ride) => {
          const rideDate = new Date(ride.created_date);
          return rideDate >= new Date(appliedFilters.startDate);
        });
      }

      if (appliedFilters.endDate) {
        allRides = allRides.filter((ride) => {
          const rideDate = new Date(ride.created_date);
          const endDateTime = new Date(appliedFilters.endDate);
          endDateTime.setHours(23, 59, 59, 999);
          return rideDate <= endDateTime;
        });
      }

      // Sort
      if (appliedFilters.sortOrder === "1") {
        allRides.reverse();
      }

      return allRides;
    },
    enabled: !!user,
    refetchInterval: 5000, // Auto-refresh cada 5 segundos
  });

  const applyFilters = () => {
    setAppliedFilters({
      sortField,
      sortOrder,
      searchField,
      searchValue,
      startDate,
      endDate,
    });
  };

  const resetFilters = () => {
    setSortField("created_date");
    setSortOrder("-1");
    setSearchField("id");
    setSearchValue("");
    setStartDate("");
    setEndDate("");
    setAppliedFilters({
      sortField: "created_date",
      sortOrder: "-1",
      searchField: "id",
      searchValue: "",
      startDate: "",
      endDate: "",
    });
  };

  const exportToExcel = () => {
    const headers = ["ID", "Driver", "Date", "Status", "Pickup", "Dropoff", "Price", "Payment"];
    const csvData = rides.map((ride) => [
      ride.id.slice(0, 8),
      ride.driver_email || "No Driver",
      format(new Date(ride.created_date), "dd/MM/yyyy HH:mm"),
      ride.status,
      ride.pickup_location,
      ride.dropoff_location,
      `$${ride.agreed_price || 0}`,
      ride.payment_method || "N/A",
    ]);

    const csvContent = [
      headers.join(","),
      ...csvData.map((row) => row.map(cell => `"${cell}"`).join(",")),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `rides_${format(new Date(), "yyyy-MM-dd")}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCancelRide = async (rideId) => {
    if (!window.confirm(t("message.cancel_ride_confirm"))) return;

    try {
      setCancellingRide(rideId);
      await base44.entities.Ride.update(rideId, { status: "cancelled" });
      alert(t("message.ride_cancelled"));
    } catch (error) {
      alert(t("error.cancel_ride_failed"));
    } finally {
      setCancellingRide(null);
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      requested: { color: "bg-yellow-100 text-yellow-800", icon: Clock, label: t("status.requested") },
      accepted: { color: "bg-blue-100 text-blue-800", icon: CheckCircle, label: t("status.accepted") },
      in_progress: { color: "bg-purple-100 text-purple-800", icon: MapPin, label: t("status.in_progress") },
      completed: { color: "bg-green-100 text-green-800", icon: CheckCircle, label: t("status.completed") },
      cancelled: { color: "bg-red-100 text-red-800", icon: XCircle, label: t("status.cancelled") },
    };

    const config = statusConfig[status] || statusConfig.requested;
    const Icon = config.icon;

    return (
      <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${config.color}`}>
        <Icon className="w-3 h-3" />
        {config.label}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">{t("title.ride_history")}</h1>
        <Button
          onClick={exportToExcel}
          variant="outline"
          className="gap-2"
          disabled={rides.length === 0}
        >
          <Download className="w-4 h-4" />
          Export Excel
        </Button>
      </div>

      {/* Filters Card */}
      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Sort Field */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <ArrowUpDown className="w-4 h-4 inline mr-1" />
                Sort By
              </label>
              <Select value={sortField} onValueChange={setSortField}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="created_date">Date</SelectItem>
                  <SelectItem value="agreed_price">Price</SelectItem>
                  <SelectItem value="status">Status</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Sort Order */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Order</label>
              <Select value={sortOrder} onValueChange={setSortOrder}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="-1">Descending</SelectItem>
                  <SelectItem value="1">Ascending</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Search Field */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Search className="w-4 h-4 inline mr-1" />
                Search By
              </label>
              <Select value={searchField} onValueChange={setSearchField}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="id">ID</SelectItem>
                  <SelectItem value="driver">Driver</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Search Value */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
              <Input
                placeholder="Enter search term..."
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
              />
            </div>

            {/* Start Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Calendar className="w-4 h-4 inline mr-1" />
                Start Date
              </label>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>

            {/* End Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">End Date</label>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                min={startDate}
              />
            </div>

            {/* Actions */}
            <div className="flex items-end gap-2 md:col-span-2">
              <Button onClick={applyFilters} className="flex-1 bg-[#15B46A] hover:bg-[#0F9456]">
                <Filter className="w-4 h-4 mr-2" />
                Apply Filters
              </Button>
              <Button onClick={resetFilters} variant="outline" className="flex-1">
                Reset
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Rides Table */}
      {isLoading ? (
        <div className="text-center py-12">
          <div className="w-16 h-16 border-4 border-[#15B46A] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading rides...</p>
        </div>
      ) : rides.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <MapPin className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 mb-4">No rides found</p>
            <Button
              onClick={() => window.location.href = createPageUrl("UserDashboard")}
              className="bg-[#15B46A] hover:bg-[#0F9456]"
            >
              Book a Ride
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">ID</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Driver</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Date/Time</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Status</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Route</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Price</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Payment</th>
                  <th className="px-6 py-4 text-center text-xs font-semibold text-gray-600 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                <AnimatePresence>
                  {rides.map((ride, index) => (
                    <motion.tr
                      key={ride.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ delay: index * 0.05 }}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <span className="text-sm font-mono text-gray-900">
                          {ride.id.slice(0, 8)}...
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm text-gray-900">
                          {ride.driver_email?.split('@')[0] || "No Driver"}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm">
                          <div className="font-medium text-gray-900">
                            {format(new Date(ride.created_date), "MMM d, yyyy")}
                          </div>
                          <div className="text-gray-500">
                            {format(new Date(ride.created_date), "h:mm a")}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        {getStatusBadge(ride.status)}
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm max-w-xs">
                          <div className="flex items-center gap-1 text-gray-900 truncate">
                            <MapPin className="w-3 h-3 text-green-600 flex-shrink-0" />
                            {ride.pickup_location}
                          </div>
                          <div className="flex items-center gap-1 text-gray-500 truncate mt-1">
                            <MapPin className="w-3 h-3 text-red-600 flex-shrink-0" />
                            {ride.dropoff_location}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-lg font-bold text-[#15B46A]">
                          ${ride.agreed_price || 0}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex px-2 py-1 text-xs font-medium rounded ${
                          ride.payment_method === 'cash' 
                            ? 'bg-green-100 text-green-800'
                            : ride.payment_method === 'card'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {ride.payment_method || 'N/A'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm">
                              Actions
                              <ChevronDown className="w-4 h-4 ml-1" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            {(ride.status === 'in_progress' || ride.status === 'completed') && (
                              <DropdownMenuItem
                                onClick={() => window.location.href = createPageUrl(`TrackRide?ride_id=${ride.id}`)}
                              >
                                <Eye className="w-4 h-4 mr-2" />
                                View Map
                              </DropdownMenuItem>
                            )}
                            {ride.status === 'completed' && (
                              <DropdownMenuItem
                                onClick={() => window.location.href = createPageUrl(`RideDetail?ride_id=${ride.id}`)}
                              >
                                <FileText className="w-4 h-4 mr-2" />
                                View Invoice
                              </DropdownMenuItem>
                            )}
                            {(ride.status === 'requested' || ride.status === 'accepted') && (
                              <DropdownMenuItem
                                onClick={() => handleCancelRide(ride.id)}
                                disabled={cancellingRide === ride.id}
                                className="text-red-600"
                              >
                                <XCircle className="w-4 h-4 mr-2" />
                                {cancellingRide === ride.id ? "Cancelling..." : "Cancel Ride"}
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
          </div>

          {/* Summary */}
          <div className="bg-gray-50 px-6 py-4 border-t">
            <div className="flex items-center justify-between text-sm text-gray-600">
              <span>Total: {rides.length} rides</span>
              <span>
                Total Spent: ${rides.reduce((sum, ride) => sum + (ride.agreed_price || 0), 0).toFixed(2)}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}