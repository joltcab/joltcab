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
          return rideDate <= new Date(appliedFilters.endDate);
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
    // Convertir datos a CSV
    const headers = ["ID", "Driver", "Date", "Status", "Pickup", "Dropoff", "Price", "Payment"];
    const csvData = rides.map((ride) => [
      ride.id,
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
      ...csvData.map((row) => row.join(",")),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `rides_${format(new Date(), "yyyy-MM-dd")}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCancelRide = async (rideId) => {
    if (!confirm("¿Estás seguro de cancelar este viaje?")) return;

    setCancellingRide(rideId);
    try {
      await base44.entities.Ride.update(rideId, {
        status: "cancelled",
      });

      await base44.entities.RideCancellation.create({
        ride_id: rideId,
        cancelled_by: "passenger",
        cancelled_by_email: user.email,
        reason: "changed_mind",
        ride_status_at_cancellation: "requested",
      });

      alert("Viaje cancelado exitosamente");
    } catch (error) {
      alert("Error al cancelar el viaje");
    } finally {
      setCancellingRide(null);
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      requested: { label: "Solicitado", color: "bg-blue-100 text-blue-800", icon: Clock },
      negotiating: { label: "Negociando", color: "bg-yellow-100 text-yellow-800", icon: AlertCircle },
      accepted: { label: "Aceptado", color: "bg-green-100 text-green-800", icon: CheckCircle },
      in_progress: { label: "En Progreso", color: "bg-purple-100 text-purple-800", icon: MapPin },
      completed: { label: "Completado", color: "bg-green-100 text-green-800", icon: CheckCircle },
      cancelled: { label: "Cancelado", color: "bg-red-100 text-red-800", icon: XCircle },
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

  const getPaymentBadge = (method) => {
    const badges = {
      cash: <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-semibold">💵 Efectivo</span>,
      card: <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-semibold">💳 Tarjeta</span>,
      wallet: <span className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-xs font-semibold">👛 Wallet</span>,
    };
    return badges[method] || <span className="text-gray-500 text-xs">N/A</span>;
  };

  if (!user) return null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-[#15B46A] to-[#0F9456] rounded-3xl p-8 text-white shadow-xl"
      >
        <h1 className="text-3xl font-bold mb-2">📜 Historial de Viajes</h1>
        <p className="text-white/90">Gestiona y revisa todos tus viajes</p>
      </motion.div>

      {/* Filtros */}
      <Card>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Sort Field */}
            <div>
              <label className="text-sm font-semibold text-gray-700 mb-2 block">Ordenar por</label>
              <Select value={sortField} onValueChange={setSortField}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="created_date">Fecha</SelectItem>
                  <SelectItem value="agreed_price">Precio</SelectItem>
                  <SelectItem value="status">Estado</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Sort Order */}
            <div>
              <label className="text-sm font-semibold text-gray-700 mb-2 block">Orden</label>
              <Select value={sortOrder} onValueChange={setSortOrder}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="-1">Más reciente primero</SelectItem>
                  <SelectItem value="1">Más antiguo primero</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Search Field */}
            <div>
              <label className="text-sm font-semibold text-gray-700 mb-2 block">Buscar por</label>
              <Select value={searchField} onValueChange={setSearchField}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="id">ID del Viaje</SelectItem>
                  <SelectItem value="driver">Conductor</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Search Value */}
            <div>
              <label className="text-sm font-semibold text-gray-700 mb-2 block">Valor</label>
              <Input
                placeholder="Escribe para buscar..."
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
              />
            </div>

            {/* Start Date */}
            <div>
              <label className="text-sm font-semibold text-gray-700 mb-2 block">Fecha Inicio</label>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>

            {/* End Date */}
            <div>
              <label className="text-sm font-semibold text-gray-700 mb-2 block">Fecha Fin</label>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>

            {/* Buttons */}
            <div className="flex items-end gap-2 lg:col-span-2">
              <Button
                onClick={applyFilters}
                className="flex-1 bg-[#15B46A] hover:bg-[#0F9456]"
              >
                <Filter className="w-4 h-4 mr-2" />
                Aplicar Filtros
              </Button>
              <Button
                onClick={resetFilters}
                variant="outline"
                className="flex-1"
              >
                <X className="w-4 h-4 mr-2" />
                Limpiar
              </Button>
              <Button
                onClick={exportToExcel}
                variant="outline"
                className="bg-green-50 hover:bg-green-100 border-green-200"
              >
                <Download className="w-4 h-4 mr-2" />
                Excel
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabla de viajes */}
      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-12 text-center">
              <div className="w-12 h-12 border-4 border-[#15B46A] border-t-transparent rounded-full animate-spin mx-auto"></div>
              <p className="mt-4 text-gray-600">Cargando viajes...</p>
            </div>
          ) : rides.length === 0 ? (
            <div className="p-12 text-center">
              <MapPin className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600 text-lg">No se encontraron viajes</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b-2 border-gray-200">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">ID</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Conductor</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Fecha/Hora</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Estado</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Precio</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Pago</th>
                    <th className="px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase">Acciones</th>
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
                          <span className="font-mono text-sm text-gray-900">
                            {ride.id.substring(0, 8)}...
                          </span>
                        </td>

                        <td className="px-6 py-4">
                          {ride.driver_email ? (
                            <span className="text-sm text-gray-900">{ride.driver_email}</span>
                          ) : (
                            <span className="text-xs text-gray-400 italic">Sin conductor</span>
                          )}
                        </td>

                        <td className="px-6 py-4">
                          <div className="text-sm">
                            <div className="font-semibold text-gray-900">
                              {format(new Date(ride.created_date), "dd MMM yyyy")}
                            </div>
                            <div className="text-gray-500 text-xs">
                              {format(new Date(ride.created_date), "hh:mm a")}
                            </div>
                          </div>
                        </td>

                        <td className="px-6 py-4">
                          {getStatusBadge(ride.status)}
                        </td>

                        <td className="px-6 py-4">
                          <span className="text-lg font-bold text-[#15B46A]">
                            ${ride.agreed_price || "0.00"}
                          </span>
                        </td>

                        <td className="px-6 py-4">
                          {getPaymentBadge(ride.payment_method)}
                        </td>

                        <td className="px-6 py-4 text-center">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm">
                                Acciones
                                <ChevronDown className="w-4 h-4 ml-1" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              {/* View Map */}
                              {(ride.status === "in_progress" || ride.status === "completed") && (
                                <DropdownMenuItem
                                  onClick={() => window.location.href = createPageUrl(`TrackRide?id=${ride.id}`)}
                                >
                                  <Eye className="w-4 h-4 mr-2" />
                                  Ver Mapa
                                </DropdownMenuItem>
                              )}

                              {/* View Invoice */}
                              {ride.status === "completed" && (
                                <DropdownMenuItem
                                  onClick={() => window.location.href = createPageUrl(`RideDetail?id=${ride.id}`)}
                                >
                                  <FileText className="w-4 h-4 mr-2" />
                                  Ver Factura
                                </DropdownMenuItem>
                              )}

                              {/* Cancel Ride */}
                              {(ride.status === "requested" || ride.status === "negotiating" || ride.status === "accepted") && (
                                <DropdownMenuItem
                                  onClick={() => handleCancelRide(ride.id)}
                                  disabled={cancellingRide === ride.id}
                                  className="text-red-600"
                                >
                                  <XCircle className="w-4 h-4 mr-2" />
                                  {cancellingRide === ride.id ? "Cancelando..." : "Cancelar Viaje"}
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
          )}
        </CardContent>
      </Card>

      {/* Stats Footer */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-6 text-center">
            <div className="text-3xl font-bold text-[#15B46A]">{rides.length}</div>
            <div className="text-sm text-gray-600 mt-1">Total Viajes</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 text-center">
            <div className="text-3xl font-bold text-green-600">
              {rides.filter((r) => r.status === "completed").length}
            </div>
            <div className="text-sm text-gray-600 mt-1">Completados</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 text-center">
            <div className="text-3xl font-bold text-blue-600">
              ${rides.reduce((sum, r) => sum + (r.agreed_price || 0), 0).toFixed(2)}
            </div>
            <div className="text-sm text-gray-600 mt-1">Total Gastado</div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}