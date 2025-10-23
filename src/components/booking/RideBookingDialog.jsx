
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
import { MessageCircle, Car, MapPin, Calendar, Clock, DollarSign, Loader2, Navigation, Users, Briefcase, AlertCircle } from "lucide-react";
import GoogleMapLoader from "../maps/GoogleMapLoader";
import AddressAutocomplete from "../maps/AddressAutocomplete";
import RouteMap from "../maps/RouteMap";
import { motion, AnimatePresence } from "framer-motion";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function RideBookingDialog({ isOpen, onClose, user }) {
  const [bookingType, setBookingType] = useState("now");
  const [pickupLocation, setPickupLocation] = useState(null);
  const [pickupAddress, setPickupAddress] = useState(""); // New state for input value
  const [dropoffLocation, setDropoffLocation] = useState(null);
  const [dropoffAddress, setDropoffAddress] = useState(""); // New state for input value
  const [scheduledDate, setScheduledDate] = useState("");
  const [scheduledTime, setScheduledTime] = useState("");
  const [passengerCount, setPassengerCount] = useState(1);
  const [luggageCount, setLuggageCount] = useState(0);
  const [selectedService, setSelectedService] = useState(null);
  const [offerPrice, setOfferPrice] = useState("");
  const [calculatedPrices, setCalculatedPrices] = useState([]);
  const [distance, setDistance] = useState(null);
  const [duration, setDuration] = useState(null);
  const [priceError, setPriceError] = useState("");
  const [loadingLocation, setLoadingLocation] = useState(false);
  const queryClient = useQueryClient();

  // Fetch active service types
  const { data: serviceTypes = [] } = useQuery({
    queryKey: ['activeServiceTypes'],
    queryFn: () => base44.entities.ServiceType.filter({ business_status: true }),
  });

  // Fetch price configurations
  const { data: priceConfigs = [] } = useQuery({
    queryKey: ['priceConfigurations'],
    queryFn: () => base44.entities.PriceConfiguration.filter({ business_status: true }),
  });

  // Fetch cities for filtering
  const { data: cities = [] } = useQuery({
    queryKey: ['cities'],
    queryFn: () => base44.entities.City.filter({ business_status: true }),
  });

  // Fetch countries
  const { data: countries = [] } = useQuery({
    queryKey: ['countries'],
    queryFn: () => base44.entities.Country.filter({ business_status: true }),
  });

  const createRideMutation = useMutation({
    mutationFn: (data) => base44.entities.Ride.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userRides'] });
      onClose();
      resetForm();
      alert("Ride requested successfully! A driver will respond soon.");
    },
  });

  // Reset form
  const resetForm = () => {
    setPickupLocation(null);
    setPickupAddress(""); // Reset address input
    setDropoffLocation(null);
    setDropoffAddress(""); // Reset address input
    setScheduledDate("");
    setScheduledTime("");
    setPassengerCount(1);
    setLuggageCount(0);
    setSelectedService(null);
    setOfferPrice("");
    setCalculatedPrices([]);
    setDistance(null);
    setDuration(null);
    setPriceError("");
  };

  // Calculate prices when locations change
  useEffect(() => {
    if (pickupLocation && dropoffLocation && serviceTypes.length > 0) {
      calculatePrices();
    }
  }, [pickupLocation, dropoffLocation, serviceTypes, priceConfigs]);

  const calculatePrices = async () => {
    try {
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
      
      // Estimate duration (average speed 40 km/h)
      const durationMin = (distanceKm / 40) * 60;
      setDuration(durationMin);

      // Calculate prices for top 3 service types
      const prices = serviceTypes.slice(0, 3).map(service => {
        // Find price configuration for this service type
        const config = priceConfigs.find(c => c.service_type_id === service.id);
        
        let calculatedPrice;
        if (config) {
          // Use configuration pricing
          const basePrice = config.base_price || 6;
          const distanceForBase = config.distance_for_base_price || 0;
          const pricePerKm = config.price_per_unit_distance || 1.75;
          const pricePerMin = config.price_per_unit_time || 0.25;
          const minFare = config.min_fare || 0;
          
          // Calculate extra distance beyond base
          const extraDistance = Math.max(0, distanceKm - distanceForBase);
          
          calculatedPrice = basePrice + (extraDistance * pricePerKm) + (durationMin * pricePerMin);
          
          // Apply minimum fare
          if (calculatedPrice < minFare) {
            calculatedPrice = minFare;
          }
          
          // Apply tax if configured
          if (config.tax > 0) {
            calculatedPrice = calculatedPrice * (1 + config.tax / 100);
          }
        } else {
          // Default calculation
          const basePrice = 6;
          const pricePerKm = 1.75;
          calculatedPrice = basePrice + (distanceKm * pricePerKm);
        }

        return {
          service,
          price: Number(calculatedPrice.toFixed(2)),
          minPrice: Number((calculatedPrice * 0.90).toFixed(2)), // User can't go below 90% of calculated price
          maxPrice: Number((calculatedPrice * 1.50).toFixed(2)), // Maximum 50% above
        };
      });

      setCalculatedPrices(prices);
      
      // Auto-select first service
      if (prices.length > 0 && !selectedService) {
        setSelectedService(prices[0]);
        setOfferPrice(prices[0].price.toFixed(2));
      }
    } catch (error) {
      console.error("Error calculating prices:", error);
    }
  };

  const handleUseCurrentLocation = () => {
    if (navigator.geolocation) {
      setLoadingLocation(true);
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          
          // Use Google Maps Geocoding to get address
          if (window.google && window.google.maps) {
            const geocoder = new window.google.maps.Geocoder();
            geocoder.geocode({ location: { lat, lng } }, (results, status) => {
              setLoadingLocation(false);
              if (status === 'OK' && results[0]) {
                const address = results[0].formatted_address;
                setPickupLocation({
                  address: address,
                  lat,
                  lng,
                  place_id: results[0].place_id,
                });
                setPickupAddress(address); // Update address input value
              } else {
                // Fallback to coordinates
                const coordAddress = `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
                setPickupLocation({
                  address: coordAddress,
                  lat,
                  lng,
                });
                setPickupAddress(coordAddress); // Update address input value
              }
            });
          } else {
            setLoadingLocation(false);
            const coordAddress = `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
            setPickupLocation({
              address: coordAddress,
              lat,
              lng,
            });
            setPickupAddress(coordAddress); // Update address input value
          }
        },
        (error) => {
          setLoadingLocation(false);
          alert("Unable to get your location. Please enter manually.");
        }
      );
    } else {
      alert("Geolocation is not supported by your browser.");
    }
  };

  const handlePickupSelected = (location) => {
    setPickupLocation(location);
    setPickupAddress(location ? location.address : ""); // Update both location object and input string
  };

  const handleDropoffSelected = (location) => {
    setDropoffLocation(location);
    setDropoffAddress(location ? location.address : ""); // Update both location object and input string
  };

  const handleServiceSelect = (priceItem) => {
    setSelectedService(priceItem);
    setOfferPrice(priceItem.price.toFixed(2));
    setPriceError("");
  };

  const handlePriceChange = (value) => {
    setOfferPrice(value);
    
    if (selectedService && value) {
      const numValue = parseFloat(value);
      if (numValue < selectedService.minPrice) {
        setPriceError(`Minimum price is $${selectedService.minPrice.toFixed(2)}`);
      } else if (numValue > selectedService.maxPrice) {
        setPriceError(`Maximum price is $${selectedService.maxPrice.toFixed(2)}`);
      } else {
        setPriceError("");
      }
    }
  };

  const handleBookViaApp = () => {
    if (!pickupLocation || !dropoffLocation) {
      alert("Please select pickup and dropoff locations");
      return;
    }

    if (!selectedService) {
      alert("Please select a service type");
      return;
    }

    const numPrice = parseFloat(offerPrice);
    if (!numPrice || numPrice < selectedService.minPrice || numPrice > selectedService.maxPrice) {
      alert(`Price must be between $${selectedService.minPrice.toFixed(2)} and $${selectedService.maxPrice.toFixed(2)}`);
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
      passenger_offer: numPrice,
      status: "requested",
      distance_km: distance,
      duration_minutes: Math.round(duration),
      scheduled_date: bookingType === "schedule" ? scheduledDate : null,
      scheduled_time: bookingType === "schedule" ? scheduledTime : null,
    };

    createRideMutation.mutate(rideData);
  };

  const handleBookViaWhatsApp = () => {
    const pickup = pickupLocation?.address || "Not set";
    const dropoff = dropoffLocation?.address || "Not set";
    const when = bookingType === "now" ? "Right now" : `${scheduledDate} at ${scheduledTime}`;
    const service = selectedService?.service.name || "Standard";
    const price = offerPrice || "Not specified";
    
    const message = `Hello JoltCab! I need a ride:\n\n` +
                   `📍 Pickup: ${pickup}\n` +
                   `📍 Dropoff: ${dropoff}\n` +
                   `🕐 When: ${when}\n` +
                   `🚗 Service: ${service}\n` +
                   `👥 Passengers: ${passengerCount}\n` +
                   `💼 Luggage: ${luggageCount}\n` +
                   `💰 My offer: $${price}\n\n` +
                   `Please confirm availability.`;
    
    const whatsappUrl = `https://wa.me/14707484747?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">Book Your Ride</DialogTitle>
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
          <TabsContent value="app" className="space-y-6 mt-6">
            {/* Step 1: Booking Type */}
            <Card>
              <CardContent className="pt-6">
                <Label className="text-base font-semibold mb-3 block">When do you need the ride?</Label>
                <div className="grid grid-cols-2 gap-4">
                  <Button
                    type="button"
                    variant={bookingType === "now" ? "default" : "outline"}
                    onClick={() => setBookingType("now")}
                    className={bookingType === "now" ? "bg-[#15B46A] hover:bg-[#0F9456]" : ""}
                  >
                    <Clock className="w-4 h-4 mr-2" />
                    Now
                  </Button>
                  <Button
                    type="button"
                    variant={bookingType === "schedule" ? "default" : "outline"}
                    onClick={() => setBookingType("schedule")}
                    className={bookingType === "schedule" ? "bg-[#15B46A] hover:bg-[#0F9456]" : ""}
                  >
                    <Calendar className="w-4 h-4 mr-2" />
                    Schedule
                  </Button>
                </div>

                {bookingType === "schedule" && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    className="grid md:grid-cols-2 gap-4 mt-4"
                  >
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
                  </motion.div>
                )}
              </CardContent>
            </Card>

            {/* Step 2: Locations */}
            <Card>
              <CardContent className="pt-6 space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <Label className="flex items-center gap-2 text-base font-semibold">
                      <MapPin className="w-4 h-4 text-green-600" />
                      Pickup Location
                    </Label>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={handleUseCurrentLocation}
                      disabled={loadingLocation}
                    >
                      {loadingLocation ? (
                        <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                      ) : (
                        <Navigation className="w-3 h-3 mr-1" />
                      )}
                      Use Current
                    </Button>
                  </div>
                  <GoogleMapLoader>
                    <AddressAutocomplete
                      value={pickupAddress} // Use new state
                      onPlaceSelected={handlePickupSelected} // Use new handler
                      placeholder="Enter pickup address..."
                    />
                  </GoogleMapLoader>
                </div>

                <div>
                  <Label className="flex items-center gap-2 mb-2 text-base font-semibold">
                    <MapPin className="w-4 h-4 text-red-600" />
                    Dropoff Location
                  </Label>
                  <GoogleMapLoader>
                    <AddressAutocomplete
                      value={dropoffAddress} // Use new state
                      onPlaceSelected={handleDropoffSelected} // Use new handler
                      placeholder="Enter dropoff address..."
                    />
                  </GoogleMapLoader>
                </div>
              </CardContent>
            </Card>

            {/* Step 3: Map Preview & Route Info */}
            <AnimatePresence>
              {pickupLocation && dropoffLocation && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                >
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
                        <div className="grid grid-cols-2 gap-4 mt-4">
                          <div className="text-center p-4 bg-blue-50 rounded-lg">
                            <p className="text-3xl font-bold text-blue-600">
                              {distance.toFixed(1)} km
                            </p>
                            <p className="text-sm text-gray-600">Distance</p>
                          </div>
                          <div className="text-center p-4 bg-purple-50 rounded-lg">
                            <p className="text-3xl font-bold text-purple-600">
                              {Math.round(duration)} min
                            </p>
                            <p className="text-sm text-gray-600">Duration</p>
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Step 4: Service Selection */}
            <AnimatePresence>
              {calculatedPrices.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <Card>
                    <CardContent className="pt-6">
                      <Label className="text-base font-semibold mb-4 block">Choose Your Service</Label>
                      <div className="grid md:grid-cols-3 gap-4">
                        {calculatedPrices.map((priceItem, index) => (
                          <motion.div
                            key={priceItem.service.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.1 }}
                          >
                            <button
                              type="button"
                              onClick={() => handleServiceSelect(priceItem)}
                              className={`w-full p-4 rounded-xl border-2 transition-all hover:shadow-lg ${
                                selectedService?.service.id === priceItem.service.id
                                  ? 'border-[#15B46A] bg-green-50'
                                  : 'border-gray-200 hover:border-[#15B46A]'
                              }`}
                            >
                              <div className="text-center">
                                <div className="text-4xl mb-2">🚗</div>
                                <h4 className="font-bold text-gray-900 mb-1">
                                  {priceItem.service.name}
                                </h4>
                                <p className="text-xs text-gray-600 mb-3">
                                  {priceItem.service.description || `Up to ${priceItem.service.max_space} passengers`}
                                </p>
                                <div className="text-2xl font-bold text-[#15B46A]">
                                  ${priceItem.price.toFixed(2)}
                                </div>
                                <p className="text-xs text-gray-500 mt-1">
                                  Estimated fare
                                </p>
                              </div>
                            </button>
                          </motion.div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Step 5: Additional Details */}
            <AnimatePresence>
              {selectedService && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <Card>
                    <CardContent className="pt-6 space-y-4">
                      <Label className="text-base font-semibold block">Additional Details</Label>
                      <div className="grid md:grid-cols-3 gap-4">
                        <div>
                          <Label className="flex items-center gap-2 mb-2">
                            <Users className="w-4 h-4" />
                            Passengers
                          </Label>
                          <Select 
                            value={String(passengerCount)} 
                            onValueChange={(v) => setPassengerCount(parseInt(v))}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {[1, 2, 3, 4, 5, 6, 7, 8].map(n => (
                                <SelectItem key={n} value={String(n)}>
                                  {n} Passenger{n > 1 ? 's' : ''}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        <div>
                          <Label className="flex items-center gap-2 mb-2">
                            <Briefcase className="w-4 h-4" />
                            Luggage
                          </Label>
                          <Select 
                            value={String(luggageCount)} 
                            onValueChange={(v) => setLuggageCount(parseInt(v))}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {[0, 1, 2, 3, 4, 5].map(n => (
                                <SelectItem key={n} value={String(n)}>
                                  {n} {n === 1 ? 'Bag' : 'Bags'}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        <div>
                          <Label className="flex items-center gap-2 mb-2">
                            <DollarSign className="w-4 h-4" />
                            Your Offer
                          </Label>
                          <Input
                            type="number"
                            step="0.01"
                            value={offerPrice}
                            onChange={(e) => handlePriceChange(e.target.value)}
                            placeholder="Enter your price"
                            className={priceError ? "border-red-500" : ""}
                          />
                          {priceError && (
                            <p className="text-xs text-red-600 mt-1">{priceError}</p>
                          )}
                          <p className="text-xs text-gray-500 mt-1">
                            Range: ${selectedService.minPrice.toFixed(2)} - ${selectedService.maxPrice.toFixed(2)}
                          </p>
                        </div>
                      </div>

                      <Alert className="bg-blue-50 border-blue-200">
                        <AlertCircle className="w-4 h-4 text-blue-600" />
                        <AlertDescription className="text-sm text-blue-900">
                          You can negotiate the price within 10% below to 50% above the estimated fare. 
                          Drivers can accept, counter-offer, or decline your request.
                        </AlertDescription>
                      </Alert>
                    </CardContent>
                  </Card>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Submit Button */}
            <AnimatePresence>
              {selectedService && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <Button
                    onClick={handleBookViaApp}
                    disabled={createRideMutation.isPending || !!priceError}
                    className="w-full bg-gradient-to-r from-[#15B46A] to-[#0F9456] hover:from-[#0F9456] hover:to-[#15B46A] h-16 text-lg font-semibold shadow-xl"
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
                </motion.div>
              )}
            </AnimatePresence>
          </TabsContent>

          {/* WhatsApp Booking */}
          <TabsContent value="whatsapp" className="space-y-6 mt-6">
            <Card>
              <CardContent className="pt-6 space-y-4">
                {/* Same location inputs but simplified */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <Label className="flex items-center gap-2 text-base font-semibold">
                      <MapPin className="w-4 h-4 text-green-600" />
                      Pickup Location
                    </Label>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={handleUseCurrentLocation}
                      disabled={loadingLocation}
                    >
                      {loadingLocation ? (
                        <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                      ) : (
                        <Navigation className="w-3 h-3 mr-1" />
                      )}
                      Use Current
                    </Button>
                  </div>
                  <GoogleMapLoader>
                    <AddressAutocomplete
                      value={pickupAddress} // Use new state
                      onPlaceSelected={handlePickupSelected} // Use new handler
                      placeholder="Enter pickup address..."
                    />
                  </GoogleMapLoader>
                </div>

                <div>
                  <Label className="flex items-center gap-2 mb-2 text-base font-semibold">
                    <MapPin className="w-4 h-4 text-red-600" />
                    Dropoff Location
                  </Label>
                  <GoogleMapLoader>
                    <AddressAutocomplete
                      value={dropoffAddress} // Use new state
                      onPlaceSelected={handleDropoffSelected} // Use new handler
                      placeholder="Enter dropoff address..."
                    />
                  </GoogleMapLoader>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <Button
                    type="button"
                    variant={bookingType === "now" ? "default" : "outline"}
                    onClick={() => setBookingType("now")}
                    className={bookingType === "now" ? "bg-[#15B46A]" : ""}
                  >
                    Now
                  </Button>
                  <Button
                    type="button"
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

                {calculatedPrices.length > 0 && (
                  <div>
                    <Label className="mb-2 block">Service Type</Label>
                    <Select 
                      value={selectedService?.service.id} 
                      onValueChange={(id) => {
                        const service = calculatedPrices.find(p => p.service.id === id);
                        if (service) handleServiceSelect(service);
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select service" />
                      </SelectTrigger>
                      <SelectContent>
                        {calculatedPrices.map(p => (
                          <SelectItem key={p.service.id} value={p.service.id}>
                            {p.service.name} - ${p.price.toFixed(2)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                <div className="grid grid-cols-3 gap-4">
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
                    <Label>Luggage</Label>
                    <Select value={String(luggageCount)} onValueChange={(v) => setLuggageCount(parseInt(v))}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {[0, 1, 2, 3, 4, 5].map(n => (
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
                      placeholder="Price"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Button
              onClick={handleBookViaWhatsApp}
              className="w-full bg-green-600 hover:bg-green-700 h-14 text-lg font-semibold"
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
