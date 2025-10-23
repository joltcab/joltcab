import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Phone, MessageCircle, Star, User, Car, 
  Navigation, Clock, MapPin, AlertCircle 
} from "lucide-react";
import LiveTrackingMap from "./LiveTrackingMap";
import { Alert, AlertDescription } from "@/components/ui/alert";
import GoogleMapLoader from "../maps/GoogleMapLoader";

export default function PassengerTrackingView({ ride }) {
  const [driverLocation, setDriverLocation] = useState(null);

  // Get driver profile
  const { data: driverProfile } = useQuery({
    queryKey: ["driverProfile", ride.driver_email],
    queryFn: () => base44.entities.DriverProfile.filter({ user_email: ride.driver_email }),
    enabled: !!ride.driver_email,
  });

  const driver = driverProfile?.[0];

  // TODO: In production, listen to Firebase Realtime Database or WebSocket
  // for real-time driver location updates
  useEffect(() => {
    // Simulated initial location
    setDriverLocation({
      lat: ride.pickup_lat + (Math.random() - 0.5) * 0.005,
      lng: ride.pickup_lng + (Math.random() - 0.5) * 0.005,
      heading: Math.random() * 360,
      speed: 35,
      timestamp: Date.now(),
    });
  }, [ride]);

  const getStatusMessage = () => {
    switch (ride.status) {
      case 'accepted':
        return "Driver is on the way to pick you up";
      case 'in_progress':
        return "You're on your way to destination";
      case 'arrived':
        return "Driver has arrived at pickup location";
      default:
        return "Tracking not available";
    }
  };

  const getStatusColor = () => {
    switch (ride.status) {
      case 'accepted':
        return "bg-blue-500";
      case 'in_progress':
        return "bg-green-500";
      case 'arrived':
        return "bg-purple-500";
      default:
        return "bg-gray-500";
    }
  };

  return (
    <div className="space-y-6">
      {/* Status Header */}
      <Alert className="border-[#15B46A] bg-green-50">
        <Navigation className="h-4 w-4 text-[#15B46A]" />
        <AlertDescription className="text-gray-900 font-medium">
          {getStatusMessage()}
        </AlertDescription>
      </Alert>

      {/* Driver Info Card */}
      {driver && (
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-gradient-to-br from-[#15B46A] to-[#0F9456] rounded-full flex items-center justify-center text-white text-2xl font-bold">
                  {ride.driver_email?.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="font-semibold text-gray-900 text-lg">{ride.driver_email}</p>
                  <div className="flex items-center gap-2 mt-1">
                    {driver.rating && (
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                        <span className="text-sm font-medium">{driver.rating}</span>
                      </div>
                    )}
                    <Badge className={getStatusColor()}>
                      {ride.status.replace('_', ' ')}
                    </Badge>
                  </div>
                  {driver.vehicle_make && (
                    <p className="text-sm text-gray-600 mt-1">
                      {driver.vehicle_color} {driver.vehicle_make} {driver.vehicle_model} • {driver.vehicle_plate}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <Button
                  size="sm"
                  className="bg-[#15B46A] hover:bg-[#0F9456]"
                  onClick={() => window.location.href = `tel:${driver.phone || ''}`}
                >
                  <Phone className="w-4 h-4 mr-2" />
                  Call
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => window.open(`https://wa.me/14707484747?text=Regarding ride ${ride.id}`, '_blank')}
                >
                  <MessageCircle className="w-4 h-4 mr-2" />
                  Message
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Live Map */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-[#15B46A]" />
            Live Tracking
          </CardTitle>
        </CardHeader>
        <CardContent>
          <GoogleMapLoader>
            <LiveTrackingMap
              ride={ride}
              driverLocation={driverLocation}
              onDriverLocationUpdate={setDriverLocation}
            />
          </GoogleMapLoader>
        </CardContent>
      </Card>

      {/* Trip Details */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Navigation className="w-5 h-5 text-[#15B46A]" />
            Trip Details
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-start gap-3 p-4 bg-green-50 rounded-lg">
            <MapPin className="w-5 h-5 text-green-600 mt-1 flex-shrink-0" />
            <div>
              <p className="font-semibold text-gray-900">Pickup</p>
              <p className="text-sm text-gray-600">{ride.pickup_location}</p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-4 bg-red-50 rounded-lg">
            <MapPin className="w-5 h-5 text-red-600 mt-1 flex-shrink-0" />
            <div>
              <p className="font-semibold text-gray-900">Dropoff</p>
              <p className="text-sm text-gray-600">{ride.dropoff_location}</p>
            </div>
          </div>

          {ride.agreed_price && (
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <span className="font-semibold text-gray-900">Fare</span>
              <span className="text-2xl font-bold text-[#15B46A]">${ride.agreed_price}</span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Safety Features */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-[#15B46A]" />
            Safety
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <Button variant="outline" className="w-full justify-start">
              <User className="w-4 h-4 mr-2" />
              Share Trip with Friends
            </Button>
            <Button variant="outline" className="w-full justify-start text-red-600 hover:text-red-700">
              <AlertCircle className="w-4 h-4 mr-2" />
              Emergency Contact
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}