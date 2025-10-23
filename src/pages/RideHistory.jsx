import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  MapPin,
  Calendar,
  DollarSign,
  Star,
  Search,
  Filter,
  Download,
  Eye,
} from "lucide-react";
import { motion } from "framer-motion";
import { createPageUrl } from "@/utils";
import RatingDialog from "../components/ratings/RatingDialog";

export default function RideHistory() {
  const [user, setUser] = React.useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedRide, setSelectedRide] = useState(null);
  const [showRatingDialog, setShowRatingDialog] = useState(false);

  React.useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);
    } catch (error) {
      window.location.href = createPageUrl("PassengerAuth");
    }
  };

  const { data: rides = [] } = useQuery({
    queryKey: ["userRides", user?.email],
    queryFn: () => {
      if (user?.role === 'driver') {
        return base44.entities.Ride.filter({ driver_email: user.email }, "-created_date", 100);
      }
      return base44.entities.Ride.filter({ passenger_email: user.email }, "-created_date", 100);
    },
    enabled: !!user,
  });

  const filteredRides = rides.filter(ride => {
    const matchesSearch = 
      ride.pickup_location?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ride.dropoff_location?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === "all" || ride.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const stats = {
    total: rides.length,
    completed: rides.filter(r => r.status === 'completed').length,
    cancelled: rides.filter(r => r.status === 'cancelled').length,
    totalSpent: rides
      .filter(r => r.status === 'completed')
      .reduce((sum, r) => sum + (r.agreed_price || 0), 0),
  };

  const getStatusColor = (status) => {
    const colors = {
      completed: "bg-green-100 text-green-800",
      cancelled: "bg-red-100 text-red-800",
      in_progress: "bg-blue-100 text-blue-800",
      requested: "bg-yellow-100 text-yellow-800",
    };
    return colors[status] || "bg-gray-100 text-gray-800";
  };

  const handleRateRide = (ride) => {
    setSelectedRide(ride);
    setShowRatingDialog(true);
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-12 h-12 border-4 border-[#15B46A] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Ride History</h1>
          <p className="text-gray-600 mt-1">View all your past rides</p>
        </div>
        <Button variant="outline" className="gap-2">
          <Download className="w-4 h-4" />
          Export
        </Button>
      </div>

      {/* Stats */}
      <div className="grid md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Rides</p>
                <p className="text-3xl font-bold text-gray-900">{stats.total}</p>
              </div>
              <MapPin className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Completed</p>
                <p className="text-3xl font-bold text-green-600">{stats.completed}</p>
              </div>
              <Star className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Cancelled</p>
                <p className="text-3xl font-bold text-red-600">{stats.cancelled}</p>
              </div>
              <Calendar className="w-8 h-8 text-red-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Spent</p>
                <p className="text-3xl font-bold text-[#15B46A]">${stats.totalSpent.toFixed(2)}</p>
              </div>
              <DollarSign className="w-8 h-8 text-[#15B46A]" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Search by location..."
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
              </TabsList>
            </Tabs>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {filteredRides.length === 0 ? (
              <div className="text-center py-12">
                <MapPin className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">No rides found</p>
              </div>
            ) : (
              filteredRides.map((ride, index) => (
                <motion.div
                  key={ride.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="border border-gray-200 rounded-xl p-4 hover:border-[#15B46A] hover:shadow-md transition-all"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-3">
                        <Badge className={getStatusColor(ride.status)}>
                          {ride.status}
                        </Badge>
                        <span className="text-xs text-gray-500">
                          {new Date(ride.created_date).toLocaleDateString()}
                        </span>
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-start gap-2">
                          <MapPin className="w-4 h-4 text-green-600 mt-1 flex-shrink-0" />
                          <div>
                            <p className="text-sm font-medium text-gray-900">Pickup</p>
                            <p className="text-sm text-gray-600">{ride.pickup_location}</p>
                          </div>
                        </div>

                        <div className="flex items-start gap-2">
                          <MapPin className="w-4 h-4 text-red-600 mt-1 flex-shrink-0" />
                          <div>
                            <p className="text-sm font-medium text-gray-900">Dropoff</p>
                            <p className="text-sm text-gray-600">{ride.dropoff_location}</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="text-right ml-4">
                      {ride.agreed_price && (
                        <p className="text-2xl font-bold text-[#15B46A] mb-2">
                          ${ride.agreed_price}
                        </p>
                      )}
                      
                      {ride.status === 'completed' && (
                        <div className="flex flex-col gap-2">
                          {user.role === 'driver' ? (
                            ride.rating_passenger ? (
                              <div className="flex items-center gap-1 justify-end">
                                <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                                <span className="text-sm font-medium">{ride.rating_passenger}</span>
                              </div>
                            ) : (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleRateRide(ride)}
                                className="text-xs"
                              >
                                <Star className="w-3 h-3 mr-1" />
                                Rate Passenger
                              </Button>
                            )
                          ) : (
                            ride.rating_driver ? (
                              <div className="flex items-center gap-1 justify-end">
                                <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                                <span className="text-sm font-medium">{ride.rating_driver}</span>
                              </div>
                            ) : (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleRateRide(ride)}
                                className="text-xs"
                              >
                                <Star className="w-3 h-3 mr-1" />
                                Rate Driver
                              </Button>
                            )
                          )}
                          
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => window.location.href = createPageUrl("RideDetail") + "?id=" + ride.id}
                            className="text-xs"
                          >
                            <Eye className="w-3 h-3 mr-1" />
                            Details
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* Rating Dialog */}
      {showRatingDialog && selectedRide && (
        <RatingDialog
          isOpen={showRatingDialog}
          onClose={() => {
            setShowRatingDialog(false);
            setSelectedRide(null);
          }}
          ride={selectedRide}
          userRole={user.role}
        />
      )}
    </div>
  );
}