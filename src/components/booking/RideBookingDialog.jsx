
import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MessageCircle, Car, MapPin, Calendar, Clock, DollarSign, Loader2, Navigation } from "lucide-react";
import GoogleMapLoader from "../maps/GoogleMapLoader";
import AddressAutocomplete from "../maps/AddressAutocomplete";
import RouteMap from "../maps/RouteMap";
import { motion } from "framer-motion";

export default function RideBookingDialog({ isOpen, onClose, user }) {
  const [bookingType, setBookingType] = useState("now");
  const [pickupLocation, setPickupLocation] = useState(null);
  const [dropoffLocation, setDropoffLocation] = useState(null);
  const [scheduledDate, setScheduledDate] = useState("");
  const [scheduledTime, setScheduledTime] = useState("");
  const [passengerCount, setPassengerCount] = useState(1);
  const [offerPrice, setOfferPrice] = useState("");
  const [estimatedPrice, setEstimatedPrice] = useState(null);
  const [distance, setDistance] = useState(null);
  const [duration, setDuration] = useState(null);
  const queryClient = useQueryClient();

  const { data: serviceTypes = [] } = useQuery({
    queryKey: ['serviceTypes'],
    queryFn: () => base44.entities.ServiceType.filter({ business_status: true }),
  });

  const createRideMutation = useMutation({
    mutationFn: (data) => base44.entities.Ride.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userRides'] });
      onClose();
      alert("Ride requested successfully! A driver will respond soon.");
    },
  });

  // Calculate route and price when both locations are set
  useEffect(() => {
    if (pickupLocation && dropoffLocation) {
      calculateRoute();
    }
  }, [pickupLocation, dropoffLocation]);

  const calculateRoute = async () => {
    try {
      // Calculate distance (simplified - in production use Google Distance Matrix)
      const lat1 = pickupLocation.lat;
      const lng1 = pickupLocation.lng;
      const lat2 = dropoffLocation.lat;
      const lng2 = dropoffLocation.lng;
      
      // Haversine formula for distance
      const R = 6371; // Earth's radius in km
      const dLat = (lat2 - lat1) * Math.PI / 180;
      const dLng = (lng2 - lng1) * Math.PI / 180;
      const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
                Math.sin(dLng/2) * Math.sin(dLng/2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
      const distanceKm = R * c;
      
      setDistance(distanceKm);
      
      // Estimate duration (assuming average speed of 40 km/h)
      const durationMin = (distanceKm / 40) * 60;
      setDuration(durationMin);
      
      // Estimate price: base $6 + $1.75/km
      const basePrice = 6;
      const pricePerKm = 1.75;
      const estimated = basePrice + (distanceKm * pricePerKm);
      setEstimatedPrice(estimated);
      setOfferPrice(estimated.toFixed(2));
    } catch (error) {
      console.error("Error calculating route:", error);
    }
  };

  const handlePickupSelected = (location) => {
    setPickupLocation(location);
  };

  const handleDropoffSelected = (location) => {
    setDropoffLocation(location);
  };

  const handleBookViaApp = () => {
    if (!pickupLocation || !dropoffLocation) {
      alert("Please select pickup and dropoff locations");
      return;
    }

    if (!offerPrice || parseFloat(offerPrice) <= 0) {
      alert("Please enter your offer price");
      return;
    }

    const rideData = {
      passenger_email: user.email,
      pickup_location: pickupLocation.address,
      pickup_lat: pickupLocation.lat,
      pickup_lng: pickupLocation.lng,
      dropoff_location: dropoffLocation.address,
      dropoff_lat: dropoffLocation.lat,
      dropoff_lng: dropoffLocation.lng,
      passenger_offer: parseFloat(offerPrice),
      status: "requested",
      distance_km: distance,
      duration_minutes: Math.round(duration),
    };

    createRideMutation.mutate(rideData);
  };

  const handleBookViaWhatsApp = () => {
    const pickup = pickupLocation?.address || "Not set";
    const dropoff = dropoffLocation?.address || "Not set";
    const when = bookingType === "now" ? "Right now" : `${scheduledDate} at ${scheduledTime}`;
    const price = offerPrice || "Open to negotiate";
    
    const message = `Hello JoltCab! I need a ride:\n\n` +
                   `📍 Pickup: ${pickup}\n` +
                   `📍 Dropoff: ${dropoff}\n` +
                   `🕐 When: ${when}\n` +
                   `👥 Passengers: ${passengerCount}\n` +
                   `💰 My offer: $${price}\n\n` +
                   `Please confirm availability.`;
    
    const whatsappUrl = `https://wa.me/14707484747?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  const handleUseCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          
          // Reverse geocode to get address
          try {
            const response = await fetch(
              `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}`
            );
            const data = await response.json();
            if (data.results[0]) {
              setPickupLocation({
                address: data.results[0].formatted_address,
                lat,
                lng,
              });
            }
          } catch (error) {
            // Fallback if geocoding fails
            setPickupLocation({
              address: `${lat.toFixed(4)}, ${lng.toFixed(4)}`,
              lat,
              lng,
            });
          }
        },
        (error) => {
          alert("Unable to get your location. Please enter manually.");
        }
      );
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">Book Your Ride</DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="app" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="app" className="flex items-center gap-2">
              <Car className="w-4 h-4" />
              Book via App
            </TabsTrigger>
            <TabsTrigger value="whatsapp" className="flex items-center gap-2">
              <MessageCircle className="w-4 h-4" />
              Book via WhatsApp
            </TabsTrigger>
          </TabsList>

          {/* App Booking */}
          <TabsContent value="app" className="space-y-6">
            {/* Booking Type */}
            <Card>
              <CardContent className="pt-6">
                <Label className="mb-3 block">When do you need the ride?</Label>
                <div className="grid grid-cols-2 gap-4">
                  <Button
                    variant={bookingType === "now" ? "default" : "outline"}
                    onClick={() => setBookingType("now")}
                    className={bookingType === "now" ? "bg-[#15B46A] hover:bg-[#0F9456]" : ""}
                  >
                    <Clock className="w-4 h-4 mr-2" />
                    Now
                  </Button>
                  <Button
                    variant={bookingType === "schedule" ? "default" : "outline"}
                    onClick={() => setBookingType("schedule")}
                    className={bookingType === "schedule" ? "bg-[#15B46A] hover:bg-[#0F9456]" : ""}
                  >
                    <Calendar className="w-4 h-4 mr-2" />
                    Schedule
                  </Button>
                </div>

                {bookingType === "schedule" && (
                  <div className="grid md:grid-cols-2 gap-4 mt-4">
                    <div>
                      <Label>Date</Label>
                      <Input
                        type="date"
                        value={scheduledDate}
                        onChange={(e) => setScheduledDate(e.target.value)}
                        min={new Date().toISOString().split('T')[0]}
                      />
                    </div>
                    <div>
                      <Label>Time</Label>
                      <Input
                        type="time"
                        value={scheduledTime}
                        onChange={(e) => setScheduledTime(e.target.value)}
                      />
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Locations */}
            <Card>
              <CardContent className="pt-6 space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <Label className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-green-600" />
                      Pickup Location
                    </Label>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={handleUseCurrentLocation}
                    >
                      <Navigation className="w-3 h-3 mr-1" />
                      Use Current
                    </Button>
                  </div>
                  <GoogleMapLoader>
                    <AddressAutocomplete
                      onPlaceSelected={handlePickupSelected}
                      placeholder="Enter pickup address..."
                      value={pickupLocation?.address || ''}
                    />
                  </GoogleMapLoader>
                </div>

                <div>
                  <Label className="flex items-center gap-2 mb-2">
                    <MapPin className="w-4 h-4 text-red-600" />
                    Dropoff Location
                  </Label>
                  <GoogleMapLoader>
                    <AddressAutocomplete
                      onPlaceSelected={handleDropoffSelected}
                      placeholder="Enter dropoff address..."
                      value={dropoffLocation?.address || ''}
                    />
                  </GoogleMapLoader>
                </div>
              </CardContent>
            </Card>

            {/* Map Preview */}
            {pickupLocation && dropoffLocation && (
              <Card>
                <CardContent className="pt-6">
                  <GoogleMapLoader>
                    <RouteMap
                      pickup={pickupLocation}
                      dropoff={dropoffLocation}
                      height="300px"
                    />
                  </GoogleMapLoader>
                  
                  {distance && duration && (
                    <div className="grid grid-cols-3 gap-4 mt-4">
                      <div className="text-center">
                        <p className="text-2xl font-bold text-[#15B46A]">
                          {distance.toFixed(1)} km
                        </p>
                        <p className="text-xs text-gray-600">Distance</p>
                      </div>
                      <div className="text-center">
                        <p className="text-2xl font-bold text-blue-600">
                          {Math.round(duration)} min
                        </p>
                        <p className="text-xs text-gray-600">Duration</p>
                      </div>
                      <div className="text-center">
                        <p className="text-2xl font-bold text-purple-600">
                          ${estimatedPrice?.toFixed(2)}
                        </p>
                        <p className="text-xs text-gray-600">Estimated</p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Additional Details */}
            <Card>
              <CardContent className="pt-6 space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label>Number of Passengers</Label>
                    <Select value={String(passengerCount)} onValueChange={(v) => setPassengerCount(parseInt(v))}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {[1, 2, 3, 4, 5, 6].map(n => (
                          <SelectItem key={n} value={String(n)}>{n} Passenger{n > 1 ? 's' : ''}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label className="flex items-center gap-2">
                      <DollarSign className="w-4 h-4" />
                      Your Offer Price
                    </Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={offerPrice}
                      onChange={(e) => setOfferPrice(e.target.value)}
                      placeholder="Enter your price"
                    />
                    {estimatedPrice && (
                      <p className="text-xs text-gray-500 mt-1">
                        Estimated: ${estimatedPrice.toFixed(2)}
                      </p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Submit Button */}
            <Button
              onClick={handleBookViaApp}
              disabled={createRideMutation.isPending || !pickupLocation || !dropoffLocation}
              className="w-full bg-[#15B46A] hover:bg-[#0F9456] h-14 text-lg"
            >
              {createRideMutation.isPending ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Requesting Ride...
                </>
              ) : (
                <>
                  <Car className="w-5 h-5 mr-2" />
                  Request Ride - ${offerPrice || '0.00'}
                </>
              )}
            </Button>
          </TabsContent>

          {/* WhatsApp Booking */}
          <TabsContent value="whatsapp" className="space-y-6">
            <Card>
              <CardContent className="pt-6 space-y-4">
                {/* Same location inputs but simplified */}
                <div>
                  <Label className="flex items-center gap-2 mb-2">
                    <MapPin className="w-4 h-4 text-green-600" />
                    Pickup Location
                  </Label>
                  <GoogleMapLoader>
                    <AddressAutocomplete
                      onPlaceSelected={handlePickupSelected}
                      placeholder="Enter pickup address..."
                      value={pickupLocation?.address || ''}
                    />
                  </GoogleMapLoader>
                </div>

                <div>
                  <Label className="flex items-center gap-2 mb-2">
                    <MapPin className="w-4 h-4 text-red-600" />
                    Dropoff Location
                  </Label>
                  <GoogleMapLoader>
                    <AddressAutocomplete
                      onPlaceSelected={handleDropoffSelected}
                      placeholder="Enter dropoff address..."
                      value={dropoffLocation?.address || ''}
                    />
                  </GoogleMapLoader>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <Button
                    variant={bookingType === "now" ? "default" : "outline"}
                    onClick={() => setBookingType("now")}
                    className={bookingType === "now" ? "bg-[#15B46A]" : ""}
                  >
                    Now
                  </Button>
                  <Button
                    variant={bookingType === "schedule" ? "default" : "outline"}
                    onClick={() => setBookingType("schedule")}
                    className={bookingType === "schedule" ? "bg-[#15B46A]" : ""}
                  >
                    Schedule
                  </Button>
                </div>

                {bookingType === "schedule" && (
                  <div className="grid grid-cols-2 gap-4">
                    <Input
                      type="date"
                      value={scheduledDate}
                      onChange={(e) => setScheduledDate(e.target.value)}
                      min={new Date().toISOString().split('T')[0]}
                    />
                    <Input
                      type="time"
                      value={scheduledTime}
                      onChange={(e) => setScheduledTime(e.target.value)}
                    />
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Passengers</Label>
                    <Select value={String(passengerCount)} onValueChange={(v) => setPassengerCount(parseInt(v))}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {[1, 2, 3, 4, 5, 6].map(n => (
                          <SelectItem key={n} value={String(n)}>{n}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>Your Offer ($)</Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={offerPrice}
                      onChange={(e) => setOfferPrice(e.target.value)}
                      placeholder="Your price"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Button
              onClick={handleBookViaWhatsApp}
              className="w-full bg-green-600 hover:bg-green-700 h-14 text-lg"
            >
              <MessageCircle className="w-5 h-5 mr-2" />
              Continue on WhatsApp
            </Button>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
