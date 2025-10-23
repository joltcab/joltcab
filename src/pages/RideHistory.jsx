
import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  MapPin, Calendar, Clock, DollarSign, Star, Search, 
  Filter, Download, ChevronRight, Loader2, Car, CheckCircle, XCircle
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { format } from "date-fns";
import { createPageUrl } from "@/utils";

export default function RideHistory() {
  const [user, setUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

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

  const { data: rides = [], isLoading } = useQuery({
    queryKey: ['rideHistory', user?.email],
    queryFn: async () => {
      if (user?.role === 'driver') {
        return base44.entities.Ride.filter({ driver_email: user.email }, '-created_date', 200);
      } else {
        return base44.entities.Ride.filter({ passenger_email: user.email }, '-created_date', 200);
      }
    },
    enabled: !!user,
  });

  const filteredRides = rides.filter(ride => {
    const matchesSearch = 
      ride.pickup_location?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ride.dropoff_location?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ride.driver_email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ride.passenger_email?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'all' || ride.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const stats = {
    total: rides.length,
    completed: rides.filter(r => r.status === 'completed').length,
    cancelled: rides.filter(r => r.status === 'cancelled').length,
    totalEarnings: rides
      .filter(r => r.status === 'completed')
      .reduce((sum, r) => sum + (r.agreed_price || 0), 0),
  };

  const getStatusColor = (status) => {
    const colors = {
      requested: "bg-blue-100 text-blue-800",
      accepted: "bg-green-100 text-green-800",
      in_progress: "bg-purple-100 text-purple-800",
      completed: "bg-green-100 text-green-800",
      cancelled: "bg-red-100 text-red-800",
      negotiating: "bg-yellow-100 text-yellow-800",
    };
    return colors[status] || "bg-gray-100 text-gray-800";
  };

  const exportToCSV = () => {
    const csvData = filteredRides.map(ride => ({
      Date: format(new Date(ride.created_date), 'yyyy-MM-dd HH:mm'),
      From: ride.pickup_location,
      To: ride.dropoff_location,
      Status: ride.status,
      Price: ride.agreed_price || 0,
      Distance: ride.distance_km || 0,
      Duration: ride.duration_minutes || 0,
    }));

    const csv = [
      Object.keys(csvData[0]).join(','),
      ...csvData.map(row => Object.values(row).join(','))
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ride-history-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    a.remove();
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-12 h-12 text-[#15B46A] animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-[#15B46A] to-[#0F9456] rounded-3xl p-8 text-white shadow-xl"
        >
          <h1 className="text-3xl font-bold mb-2">Ride History</h1>
          <p className="text-white/90">View all your past rides</p>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[
            { label: "Total Rides", value: stats.total, icon: Car, color: "bg-blue-500" },
            { label: "Completed", value: stats.completed, icon: CheckCircle, color: "bg-green-500" },
            { label: "Cancelled", value: stats.cancelled, icon: XCircle, color: "bg-red-500" },
            { 
              label: user?.role === 'driver' ? "Total Earnings" : "Total Spent", 
              value: `$${stats.totalEarnings.toFixed(2)}`, 
              icon: DollarSign, 
              color: "bg-purple-500" 
            },
          ].map((stat, index) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-600">{stat.label}</p>
                        <p className="text-3xl font-bold text-gray-900 mt-1">{stat.value}</p>
                      </div>
                      <div className={`w-12 h-12 ${stat.color} rounded-xl flex items-center justify-center`}>
                        <Icon className="w-6 h-6 text-white" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>

        {/* Filters and Search */}
        <Card>
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                <Input
                  placeholder="Search by location or email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>

              <Tabs value={statusFilter} onValueChange={setStatusFilter} className="w-full md:w-auto">
                <TabsList>
                  <TabsTrigger value="all">All</TabsTrigger>
                  <TabsTrigger value="completed">Completed</TabsTrigger>
                  <TabsTrigger value="cancelled">Cancelled</TabsTrigger>
                  <TabsTrigger value="in_progress">Active</TabsTrigger>
                </TabsList>
              </Tabs>

              <Button
                variant="outline"
                onClick={exportToCSV}
                disabled={filteredRides.length === 0}
              >
                <Download className="w-4 h-4 mr-2" />
                Export CSV
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Rides List */}
        <Card>
          <CardHeader>
            <CardTitle>
              {filteredRides.length} {filteredRides.length === 1 ? 'Ride' : 'Rides'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-12">
                <Loader2 className="w-12 h-12 mx-auto mb-4 text-[#15B46A] animate-spin" />
                <p className="text-gray-600">Loading rides...</p>
              </div>
            ) : filteredRides.length === 0 ? (
              <div className="text-center py-12">
                <Car className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                <p className="text-lg font-semibold text-gray-900 mb-2">No rides found</p>
                <p className="text-gray-600">
                  {searchTerm || statusFilter !== 'all' 
                    ? 'Try adjusting your filters' 
                    : 'Start booking rides to see your history'}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                <AnimatePresence>
                  {filteredRides.map((ride, index) => (
                    <motion.div
                      key={ride.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ delay: index * 0.05 }}
                      onClick={() => window.location.href = `${createPageUrl("RideDetail")}?ride_id=${ride.id}`}
                      className="cursor-pointer"
                    >
                      <Card className="hover:shadow-lg hover:border-[#15B46A] transition-all">
                        <CardContent className="p-6">
                          <div className="flex items-start justify-between gap-4">
                            {/* Ride Info */}
                            <div className="flex-1 space-y-3">
                              {/* Date and Status */}
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2 text-sm text-gray-600">
                                  <Calendar className="w-4 h-4" />
                                  {format(new Date(ride.created_date), 'MMM d, yyyy • h:mm a')}
                                </div>
                                <Badge className={getStatusColor(ride.status)}>
                                  {ride.status.replace('_', ' ')}
                                </Badge>
                              </div>

                              {/* Locations */}
                              <div className="space-y-2">
                                <div className="flex items-start gap-3">
                                  <div className="w-3 h-3 bg-green-500 rounded-full mt-1"></div>
                                  <div>
                                    <p className="text-sm text-gray-500">Pickup</p>
                                    <p className="font-semibold text-gray-900">{ride.pickup_location}</p>
                                  </div>
                                </div>
                                <div className="ml-1 border-l-2 border-dashed border-gray-300 h-4"></div>
                                <div className="flex items-start gap-3">
                                  <div className="w-3 h-3 bg-red-500 rounded-full mt-1"></div>
                                  <div>
                                    <p className="text-sm text-gray-500">Dropoff</p>
                                    <p className="font-semibold text-gray-900">{ride.dropoff_location}</p>
                                  </div>
                                </div>
                              </div>

                              {/* Details */}
                              <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                                {ride.distance_km && (
                                  <div className="flex items-center gap-1">
                                    <MapPin className="w-4 h-4" />
                                    {ride.distance_km.toFixed(1)} km
                                  </div>
                                )}
                                {ride.duration_minutes && (
                                  <div className="flex items-center gap-1">
                                    <Clock className="w-4 h-4" />
                                    {ride.duration_minutes} min
                                  </div>
                                )}
                                {user?.role === 'driver' && ride.passenger_email && (
                                  <div className="flex items-center gap-1">
                                    👤 {ride.passenger_email}
                                  </div>
                                )}
                                {user?.role !== 'driver' && ride.driver_email && (
                                  <div className="flex items-center gap-1">
                                    👨‍✈️ {ride.driver_email}
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* Price and Action */}
                            <div className="flex flex-col items-end gap-3">
                              <div className="text-right">
                                <p className="text-2xl font-bold text-[#15B46A]">
                                  ${ride.agreed_price?.toFixed(2) || '0.00'}
                                </p>
                                {ride.rating_driver && user?.role !== 'driver' && (
                                  <div className="flex items-center gap-1 mt-1">
                                    <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                                    <span className="text-sm text-gray-600">{ride.rating_driver}</span>
                                  </div>
                                )}
                                {ride.rating_passenger && user?.role === 'driver' && (
                                  <div className="flex items-center gap-1 mt-1">
                                    <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                                    <span className="text-sm text-gray-600">{ride.rating_passenger}</span>
                                  </div>
                                )}
                              </div>
                              <ChevronRight className="w-5 h-5 text-gray-400" />
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
