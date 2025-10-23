import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  MapPin,
  Calendar,
  Clock,
  DollarSign,
  Star,
  User,
  Car,
  Phone,
  Mail,
  Navigation,
  ArrowLeft,
  Download,
} from "lucide-react";
import { createPageUrl } from "@/utils";
import GoogleMapLoader from "../components/maps/GoogleMapLoader";
import RouteMap from "../components/maps/RouteMap";
import RatingDialog from "../components/ratings/RatingDialog";

export default function RideDetail() {
  const [user, setUser] = useState(null);
  const [rideId, setRideId] = useState(null);
  const [showRatingDialog, setShowRatingDialog] = useState(false);

  useEffect(() => {
    loadUser();
    const params = new URLSearchParams(window.location.search);
    setRideId(params.get("id"));
  }, []);

  const loadUser = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);
    } catch (error) {
      window.location.href = createPageUrl("PassengerAuth");
    }
  };

  const { data: ride } = useQuery({
    queryKey: ["ride", rideId],
    queryFn: async () => {
      const rides = await base44.entities.Ride.filter({ id: rideId });
      return rides[0];
    },
    enabled: !!rideId,
  });

  const { data: review } = useQuery({
    queryKey: ["review", rideId],
    queryFn: () => base44.entities.Review.filter({ ride_id: rideId }),
    enabled: !!rideId,
  });

  const { data: driverProfile } = useQuery({
    queryKey: ["driverProfile", ride?.driver_email],
    queryFn: () => base44.entities.DriverProfile.filter({ user_email: ride?.driver_email }),
    enabled: !!ride?.driver_email,
  });

  if (!ride || !user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-12 h-12 border-4 border-[#15B46A] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const getStatusColor = (status) => {
    const colors = {
      completed: "bg-green-100 text-green-800",
      cancelled: "bg-red-100 text-red-800",
      in_progress: "bg-blue-100 text-blue-800",
      requested: "bg-yellow-100 text-yellow-800",
    };
    return colors[status] || "bg-gray-100 text-gray-800";
  };

  const driver = driverProfile?.[0];
  const myReview = review?.[0];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => window.history.back()}
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Ride Details</h1>
            <p className="text-gray-600 mt-1">
              {new Date(ride.created_date).toLocaleString()}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Badge className={getStatusColor(ride.status)} style={{ fontSize: '1rem', padding: '0.5rem 1rem' }}>
            {ride.status}
          </Badge>
          <Button variant="outline" className="gap-2">
            <Download className="w-4 h-4" />
            Receipt
          </Button>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Map */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Navigation className="w-5 h-5" />
                Route
              </CardTitle>
            </CardHeader>
            <CardContent>
              {ride.pickup_lat && ride.dropoff_lat && (
                <GoogleMapLoader>
                  <RouteMap
                    pickup={{
                      lat: ride.pickup_lat,
                      lng: ride.pickup_lng,
                      address: ride.pickup_location,
                    }}
                    dropoff={{
                      lat: ride.dropoff_lat,
                      lng: ride.dropoff_lng,
                      address: ride.dropoff_location,
                    }}
                    height="400px"
                  />
                </GoogleMapLoader>
              )}
            </CardContent>
          </Card>

          {/* Locations */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="w-5 h-5" />
                Trip Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-3 p-4 bg-green-50 rounded-lg">
                <MapPin className="w-5 h-5 text-green-600 mt-1" />
                <div>
                  <p className="font-semibold text-gray-900">Pickup Location</p>
                  <p className="text-gray-600">{ride.pickup_location}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-4 bg-red-50 rounded-lg">
                <MapPin className="w-5 h-5 text-red-600 mt-1" />
                <div>
                  <p className="font-semibold text-gray-900">Dropoff Location</p>
                  <p className="text-gray-600">{ride.dropoff_location}</p>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4 pt-4">
                {ride.distance_km && (
                  <div className="flex items-center gap-2">
                    <Navigation className="w-4 h-4 text-gray-500" />
                    <div>
                      <p className="text-sm text-gray-600">Distance</p>
                      <p className="font-semibold">{ride.distance_km} km</p>
                    </div>
                  </div>
                )}

                {ride.duration_minutes && (
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-gray-500" />
                    <div>
                      <p className="text-sm text-gray-600">Duration</p>
                      <p className="font-semibold">{ride.duration_minutes} min</p>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Review Section */}
          {ride.status === 'completed' && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Star className="w-5 h-5" />
                  Rating & Review
                </CardTitle>
              </CardHeader>
              <CardContent>
                {myReview ? (
                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`w-6 h-6 ${
                            star <= myReview.rating
                              ? 'fill-yellow-400 text-yellow-400'
                              : 'text-gray-300'
                          }`}
                        />
                      ))}
                      <span className="text-lg font-bold ml-2">{myReview.rating}/5</span>
                    </div>
                    {myReview.comment && (
                      <div className="p-4 bg-gray-50 rounded-lg">
                        <p className="text-gray-700">{myReview.comment}</p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Star className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-600 mb-4">You haven't rated this ride yet</p>
                    <Button
                      onClick={() => setShowRatingDialog(true)}
                      className="bg-[#15B46A] hover:bg-[#0F9456]"
                    >
                      <Star className="w-4 h-4 mr-2" />
                      Rate {user.role === 'driver' ? 'Passenger' : 'Driver'}
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Price Breakdown */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="w-5 h-5" />
                Payment
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                {ride.passenger_offer && (
                  <div className="flex justify-between text-gray-600">
                    <span>Passenger Offer:</span>
                    <span>${ride.passenger_offer}</span>
                  </div>
                )}
                
                {ride.driver_offer && ride.driver_offer !== ride.passenger_offer && (
                  <div className="flex justify-between text-gray-600">
                    <span>Driver Counter:</span>
                    <span>${ride.driver_offer}</span>
                  </div>
                )}

                <div className="border-t pt-3">
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-gray-900">Final Price:</span>
                    <span className="text-2xl font-bold text-[#15B46A]">
                      ${ride.agreed_price || ride.passenger_offer || 0}
                    </span>
                  </div>
                </div>

                {ride.payment_method && (
                  <div className="flex justify-between text-sm text-gray-600 pt-2">
                    <span>Payment Method:</span>
                    <Badge variant="outline">{ride.payment_method}</Badge>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Driver Info */}
          {user.role !== 'driver' && driver && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Car className="w-5 h-5" />
                  Driver Info
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 bg-gradient-to-br from-[#15B46A] to-[#0F9456] rounded-full flex items-center justify-center text-white text-2xl font-bold">
                    {ride.driver_email?.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">{ride.driver_email}</p>
                    {driver.rating && (
                      <div className="flex items-center gap-1 mt-1">
                        <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                        <span className="text-sm font-medium">{driver.rating}/5</span>
                        <span className="text-xs text-gray-500">
                          ({driver.total_trips} trips)
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {driver.vehicle_make && (
                  <div className="p-4 bg-gray-50 rounded-lg space-y-2">
                    <p className="text-sm text-gray-600">Vehicle</p>
                    <p className="font-semibold text-gray-900">
                      {driver.vehicle_color} {driver.vehicle_make} {driver.vehicle_model}
                    </p>
                    <p className="text-sm text-gray-600">
                      Plate: <span className="font-medium">{driver.vehicle_plate}</span>
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Passenger Info (for drivers) */}
          {user.role === 'driver' && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="w-5 h-5" />
                  Passenger Info
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-2xl font-bold">
                    {ride.passenger_email?.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">{ride.passenger_email}</p>
                    {ride.rating_passenger && (
                      <div className="flex items-center gap-1 mt-1">
                        <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                        <span className="text-sm font-medium">{ride.rating_passenger}/5</span>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Scheduled Info */}
          {ride.scheduled_date && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="w-5 h-5" />
                  Scheduled Time
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-gray-500" />
                    <span>{new Date(ride.scheduled_date).toLocaleDateString()}</span>
                  </div>
                  {ride.scheduled_time && (
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-gray-500" />
                      <span>{ride.scheduled_time}</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Rating Dialog */}
      {showRatingDialog && (
        <RatingDialog
          isOpen={showRatingDialog}
          onClose={() => setShowRatingDialog(false)}
          ride={ride}
          userRole={user.role}
        />
      )}
    </div>
  );
}