import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  MapPin, Calendar, Clock, DollarSign, Star, Download, 
  Phone, MessageCircle, Navigation, ArrowLeft, Loader2,
  CheckCircle, XCircle, User
} from "lucide-react";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { createPageUrl } from "@/utils";
import GoogleMapLoader from "../components/maps/GoogleMapLoader";
import RouteMap from "../components/maps/RouteMap";
import RatingDialog from "../components/ratings/RatingDialog";

export default function RideDetail() {
  const [user, setUser] = useState(null);
  const [showRatingDialog, setShowRatingDialog] = useState(false);
  const urlParams = new URLSearchParams(window.location.search);
  const rideId = urlParams.get('ride_id');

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

  const { data: ride, isLoading } = useQuery({
    queryKey: ['rideDetail', rideId],
    queryFn: async () => {
      const rides = await base44.entities.Ride.filter({ id: rideId });
      return rides[0];
    },
    enabled: !!rideId,
  });

  const { data: driverProfile } = useQuery({
    queryKey: ['driverProfile', ride?.driver_email],
    queryFn: () => base44.entities.DriverProfile.filter({ user_email: ride.driver_email }),
    enabled: !!ride?.driver_email,
  });

  const { data: transaction } = useQuery({
    queryKey: ['rideTransaction', rideId],
    queryFn: async () => {
      const transactions = await base44.entities.Transaction.filter({ ride_id: rideId });
      return transactions[0];
    },
    enabled: !!rideId && ride?.status === 'completed',
  });

  const getStatusIcon = (status) => {
    const icons = {
      completed: <CheckCircle className="w-6 h-6 text-green-600" />,
      cancelled: <XCircle className="w-6 h-6 text-red-600" />,
      in_progress: <Navigation className="w-6 h-6 text-blue-600" />,
      accepted: <CheckCircle className="w-6 h-6 text-green-600" />,
      requested: <Clock className="w-6 h-6 text-yellow-600" />,
    };
    return icons[status] || <Clock className="w-6 h-6 text-gray-600" />;
  };

  const getStatusColor = (status) => {
    const colors = {
      completed: "bg-green-100 text-green-800",
      cancelled: "bg-red-100 text-red-800",
      in_progress: "bg-blue-100 text-blue-800",
      accepted: "bg-green-100 text-green-800",
      requested: "bg-yellow-100 text-yellow-800",
    };
    return colors[status] || "bg-gray-100 text-gray-800";
  };

  const downloadReceipt = () => {
    const receiptData = `
JoltCab - Ride Receipt
=====================
Date: ${format(new Date(ride.created_date), 'MMM d, yyyy • h:mm a')}
Ride ID: ${ride.id}

TRIP DETAILS
------------
From: ${ride.pickup_location}
To: ${ride.dropoff_location}
Distance: ${ride.distance_km?.toFixed(1) || 0} km
Duration: ${ride.duration_minutes || 0} minutes

FARE BREAKDOWN
--------------
Base Fare: $${((ride.agreed_price || 0) * 0.6).toFixed(2)}
Distance: $${((ride.agreed_price || 0) * 0.3).toFixed(2)}
Time: $${((ride.agreed_price || 0) * 0.1).toFixed(2)}
--------------
Total: $${ride.agreed_price?.toFixed(2) || '0.00'}

${user?.role === 'driver' ? 'EARNINGS' : 'PAYMENT'}
--------------
${user?.role === 'driver' ? 'Your earnings (85%):' : 'Paid:'} $${((ride.agreed_price || 0) * (user?.role === 'driver' ? 0.85 : 1)).toFixed(2)}
${user?.role === 'driver' ? `Platform fee (15%): $${((ride.agreed_price || 0) * 0.15).toFixed(2)}` : ''}

Thank you for using JoltCab!
    `;

    const blob = new Blob([receiptData], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `joltcab-receipt-${ride.id}.txt`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    a.remove();
  };

  const canRate = () => {
    if (!ride || ride.status !== 'completed') return false;
    if (user?.role === 'driver') {
      return !ride.rating_passenger;
    } else {
      return !ride.rating_driver;
    }
  };

  if (!user || isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-12 h-12 text-[#15B46A] animate-spin" />
      </div>
    );
  }

  if (!ride) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
        <div className="max-w-4xl mx-auto text-center py-12">
          <XCircle className="w-16 h-16 mx-auto mb-4 text-red-500" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Ride Not Found</h2>
          <p className="text-gray-600 mb-4">The ride you're looking for doesn't exist.</p>
          <Button onClick={() => window.history.back()}>Go Back</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            size="icon"
            onClick={() => window.history.back()}
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex-1"
          >
            <h1 className="text-2xl font-bold text-gray-900">Ride Details</h1>
            <p className="text-sm text-gray-600">Trip #{ride.id.substring(0, 8)}</p>
          </motion.div>
          <Button
            variant="outline"
            onClick={downloadReceipt}
            disabled={ride.status !== 'completed'}
          >
            <Download className="w-4 h-4 mr-2" />
            Receipt
          </Button>
        </div>

        {/* Status Card */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                {getStatusIcon(ride.status)}
                <div>
                  <p className="text-sm text-gray-600">Status</p>
                  <Badge className={`${getStatusColor(ride.status)} mt-1`}>
                    {ride.status.replace('_', ' ')}
                  </Badge>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-600">Total Fare</p>
                <p className="text-3xl font-bold text-[#15B46A]">
                  ${ride.agreed_price?.toFixed(2) || '0.00'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Map */}
        {ride.pickup_lat && ride.dropoff_lat && (
          <Card>
            <CardContent className="p-6">
              <GoogleMapLoader>
                <RouteMap
                  pickup={{ lat: ride.pickup_lat, lng: ride.pickup_lng }}
                  dropoff={{ lat: ride.dropoff_lat, lng: ride.dropoff_lng }}
                  height="300px"
                />
              </GoogleMapLoader>
            </CardContent>
          </Card>
        )}

        {/* Trip Details */}
        <Card>
          <CardHeader>
            <CardTitle>Trip Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Date Time */}
            <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
              <Calendar className="w-5 h-5 text-gray-600" />
              <div>
                <p className="text-sm text-gray-600">Date & Time</p>
                <p className="font-semibold text-gray-900">
                  {format(new Date(ride.created_date), 'MMMM d, yyyy • h:mm a')}
                </p>
              </div>
            </div>

            {/* Locations */}
            <div className="space-y-3">
              <div className="flex items-start gap-3 p-4 bg-green-50 rounded-lg">
                <div className="w-4 h-4 bg-green-500 rounded-full mt-1"></div>
                <div className="flex-1">
                  <p className="text-sm text-gray-600">Pickup Location</p>
                  <p className="font-semibold text-gray-900">{ride.pickup_location}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-4 bg-red-50 rounded-lg">
                <div className="w-4 h-4 bg-red-500 rounded-full mt-1"></div>
                <div className="flex-1">
                  <p className="text-sm text-gray-600">Dropoff Location</p>
                  <p className="font-semibold text-gray-900">{ride.dropoff_location}</p>
                </div>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-4">
              {ride.distance_km && (
                <div className="p-4 bg-blue-50 rounded-lg">
                  <div className="flex items-center gap-2 text-blue-600 mb-1">
                    <MapPin className="w-4 h-4" />
                    <p className="text-sm">Distance</p>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">
                    {ride.distance_km.toFixed(1)} km
                  </p>
                </div>
              )}

              {ride.duration_minutes && (
                <div className="p-4 bg-purple-50 rounded-lg">
                  <div className="flex items-center gap-2 text-purple-600 mb-1">
                    <Clock className="w-4 h-4" />
                    <p className="text-sm">Duration</p>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">
                    {ride.duration_minutes} min
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Driver/Passenger Info */}
        {user?.role === 'driver' ? (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5" />
                Passenger Information
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white text-2xl font-bold">
                    {ride.passenger_email?.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">{ride.passenger_email}</p>
                    {ride.rating_passenger && (
                      <div className="flex items-center gap-1 mt-1">
                        <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                        <span className="text-sm text-gray-600">
                          You rated: {ride.rating_passenger}/5
                        </span>
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button size="icon" variant="outline">
                    <Phone className="w-4 h-4" />
                  </Button>
                  <Button size="icon" variant="outline">
                    <MessageCircle className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ) : (
          driverProfile?.[0] && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="w-5 h-5" />
                  Driver Information
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-gradient-to-br from-[#15B46A] to-[#0F9456] rounded-full flex items-center justify-center text-white text-2xl font-bold">
                      {ride.driver_email?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">{ride.driver_email}</p>
                      <p className="text-sm text-gray-600">
                        {driverProfile[0].vehicle_make} {driverProfile[0].vehicle_model}
                      </p>
                      <p className="text-sm text-gray-600">
                        {driverProfile[0].vehicle_plate} • {driverProfile[0].vehicle_color}
                      </p>
                      {driverProfile[0].rating && (
                        <div className="flex items-center gap-1 mt-1">
                          <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                          <span className="text-sm text-gray-600">
                            {driverProfile[0].rating}/5 ({driverProfile[0].total_trips} trips)
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button size="icon" variant="outline">
                      <Phone className="w-4 h-4" />
                    </Button>
                    <Button size="icon" variant="outline">
                      <MessageCircle className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        )}

        {/* Payment Details */}
        {transaction && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="w-5 h-5" />
                Payment Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Base Fare</span>
                <span className="font-semibold">${((ride.agreed_price || 0) * 0.6).toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Distance Charge</span>
                <span className="font-semibold">${((ride.agreed_price || 0) * 0.3).toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Time Charge</span>
                <span className="font-semibold">${((ride.agreed_price || 0) * 0.1).toFixed(2)}</span>
              </div>
              <div className="border-t pt-3 flex justify-between text-lg font-bold">
                <span>Total</span>
                <span className="text-[#15B46A]">${ride.agreed_price?.toFixed(2)}</span>
              </div>
              {user?.role === 'driver' && (
                <>
                  <div className="border-t pt-3 space-y-2">
                    <div className="flex justify-between text-green-600">
                      <span>Your Earnings (85%)</span>
                      <span className="font-bold">${((ride.agreed_price || 0) * 0.85).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-gray-500 text-sm">
                      <span>Platform Fee (15%)</span>
                      <span>${((ride.agreed_price || 0) * 0.15).toFixed(2)}</span>
                    </div>
                  </div>
                </>
              )}
              <div className="pt-3 flex items-center justify-between">
                <span className="text-sm text-gray-600">Payment Method</span>
                <Badge variant="outline">{transaction.payment_method}</Badge>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Rate Button */}
        {canRate() && (
          <Button
            onClick={() => setShowRatingDialog(true)}
            className="w-full h-14 bg-[#15B46A] hover:bg-[#0F9456] text-lg"
          >
            <Star className="w-5 h-5 mr-2" />
            Rate {user?.role === 'driver' ? 'Passenger' : 'Driver'}
          </Button>
        )}

        {/* Rating Dialog */}
        {showRatingDialog && (
          <RatingDialog
            isOpen={showRatingDialog}
            onClose={() => setShowRatingDialog(false)}
            ride={ride}
            userRole={user?.role}
          />
        )}
      </div>
    </div>
  );
}