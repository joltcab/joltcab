import React from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Car, MapPin, DollarSign } from "lucide-react";

export default function TripManagement() {
  const { data: trips = [] } = useQuery({
    queryKey: ['allTrips'],
    queryFn: () => base44.entities.Ride.list('-created_date', 100),
  });

  const getStatusColor = (status) => {
    const colors = {
      'PENDING': 'bg-yellow-100 text-yellow-800',
      'IN_PROGRESS': 'bg-blue-100 text-blue-800',
      'COMPLETED': 'bg-green-100 text-green-800',
      'CANCELLED': 'bg-red-100 text-red-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Car className="w-5 h-5" />
          Trip Management ({trips.length} trips)
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {trips.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <Car className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <p>No trips yet</p>
            </div>
          ) : (
            trips.map((trip) => (
              <div
                key={trip.id}
                className="flex items-center justify-between p-4 border border-gray-200 rounded-xl hover:shadow-md transition-all"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <MapPin className="w-4 h-4 text-green-600" />
                    <p className="text-sm font-medium">{trip.pickup_location}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-red-600" />
                    <p className="text-sm font-medium">{trip.dropoff_location}</p>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    {new Date(trip.created_date).toLocaleString()}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  {trip.agreed_price && (
                    <div className="text-right">
                      <div className="flex items-center gap-1 text-green-600 font-bold">
                        <DollarSign className="w-4 h-4" />
                        {trip.agreed_price}
                      </div>
                    </div>
                  )}
                  <Badge className={getStatusColor(trip.status)}>
                    {trip.status}
                  </Badge>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}