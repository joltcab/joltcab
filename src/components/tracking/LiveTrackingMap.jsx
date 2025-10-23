import React, { useState, useEffect, useRef } from "react";
import { useGoogleMaps } from "../maps/GoogleMapLoader";
import { Car, Navigation, Clock, User } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { motion, AnimatePresence } from "framer-motion";

export default function LiveTrackingMap({ ride, driverLocation, onDriverLocationUpdate }) {
  const { isLoaded } = useGoogleMaps();
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const driverMarkerRef = useRef(null);
  const pickupMarkerRef = useRef(null);
  const dropoffMarkerRef = useRef(null);
  const routePolylineRef = useRef(null);
  const [eta, setEta] = useState(null);
  const [distance, setDistance] = useState(null);

  useEffect(() => {
    if (!isLoaded || !window.google || !mapRef.current) return;

    // Initialize map
    const map = new window.google.maps.Map(mapRef.current, {
      zoom: 14,
      center: { lat: ride.pickup_lat, lng: ride.pickup_lng },
      styles: [
        {
          featureType: "poi",
          elementType: "labels",
          stylers: [{ visibility: "off" }],
        },
      ],
    });

    mapInstanceRef.current = map;

    // Add pickup marker
    pickupMarkerRef.current = new window.google.maps.Marker({
      position: { lat: ride.pickup_lat, lng: ride.pickup_lng },
      map: map,
      icon: {
        path: window.google.maps.SymbolPath.CIRCLE,
        scale: 10,
        fillColor: "#15B46A",
        fillOpacity: 1,
        strokeColor: "#FFFFFF",
        strokeWeight: 2,
      },
      title: "Pickup Location",
    });

    // Add dropoff marker
    dropoffMarkerRef.current = new window.google.maps.Marker({
      position: { lat: ride.dropoff_lat, lng: ride.dropoff_lng },
      map: map,
      icon: {
        path: window.google.maps.SymbolPath.CIRCLE,
        scale: 10,
        fillColor: "#EF4444",
        fillOpacity: 1,
        strokeColor: "#FFFFFF",
        strokeWeight: 2,
      },
      title: "Dropoff Location",
    });

    return () => {
      if (pickupMarkerRef.current) pickupMarkerRef.current.setMap(null);
      if (dropoffMarkerRef.current) dropoffMarkerRef.current.setMap(null);
      if (driverMarkerRef.current) driverMarkerRef.current.setMap(null);
      if (routePolylineRef.current) routePolylineRef.current.setMap(null);
    };
  }, [isLoaded, ride]);

  useEffect(() => {
    if (!mapInstanceRef.current || !driverLocation || !window.google) return;

    const driverPos = { lat: driverLocation.lat, lng: driverLocation.lng };

    // Update or create driver marker
    if (driverMarkerRef.current) {
      driverMarkerRef.current.setPosition(driverPos);
    } else {
      // Create custom car icon
      const carIcon = {
        path: "M29.395,0H17.636c-3.117,0-5.643,3.467-5.643,6.584v34.804c0,3.116,2.526,5.644,5.643,5.644h11.759   c3.116,0,5.644-2.527,5.644-5.644V6.584C35.037,3.467,32.511,0,29.395,0z M34.05,14.188v11.665l-2.729,0.351v-4.806L34.05,14.188z    M32.618,10.773c-1.016,3.9-2.219,8.51-2.219,8.51H16.631l-2.222-8.51C14.41,10.773,23.293,7.755,32.618,10.773z M15.741,21.713   v4.492l-2.73-0.349V14.502L15.741,21.713z M13.011,37.938V27.579l2.73,0.343v8.196L13.011,37.938z M14.568,40.882l2.218-3.336   h13.771l2.219,3.336H14.568z M31.321,35.805v-7.872l2.729-0.355v10.048L31.321,35.805",
        fillColor: "#15B46A",
        fillOpacity: 1,
        strokeColor: "#FFFFFF",
        strokeWeight: 2,
        scale: 0.6,
        anchor: new window.google.maps.Point(23, 23),
        rotation: driverLocation.heading || 0,
      };

      driverMarkerRef.current = new window.google.maps.Marker({
        position: driverPos,
        map: mapInstanceRef.current,
        icon: carIcon,
        title: "Driver",
      });
    }

    // Calculate route to pickup (if not picked up yet)
    const destination = ride.status === 'accepted' 
      ? { lat: ride.pickup_lat, lng: ride.pickup_lng }
      : { lat: ride.dropoff_lat, lng: ride.dropoff_lng };

    const directionsService = new window.google.maps.DirectionsService();
    directionsService.route(
      {
        origin: driverPos,
        destination: destination,
        travelMode: window.google.maps.TravelMode.DRIVING,
      },
      (result, status) => {
        if (status === "OK") {
          // Update route
          if (routePolylineRef.current) {
            routePolylineRef.current.setMap(null);
          }

          routePolylineRef.current = new window.google.maps.Polyline({
            path: result.routes[0].overview_path,
            geodesic: true,
            strokeColor: "#15B46A",
            strokeOpacity: 0.8,
            strokeWeight: 4,
            map: mapInstanceRef.current,
          });

          // Update ETA and distance
          const leg = result.routes[0].legs[0];
          setEta(leg.duration.text);
          setDistance(leg.distance.text);

          // Adjust bounds to show driver and destination
          const bounds = new window.google.maps.LatLngBounds();
          bounds.extend(driverPos);
          bounds.extend(destination);
          mapInstanceRef.current.fitBounds(bounds);
        }
      }
    );
  }, [driverLocation, ride]);

  // Simulate driver location updates (in production, this would come from WebSocket/Firebase)
  useEffect(() => {
    if (ride.status !== 'in_progress' && ride.status !== 'accepted') return;

    const interval = setInterval(() => {
      // Simulate driver moving (in production, driver app sends real GPS)
      if (onDriverLocationUpdate) {
        // This is just for demo - real app would receive from backend
        const mockLat = ride.pickup_lat + (Math.random() - 0.5) * 0.01;
        const mockLng = ride.pickup_lng + (Math.random() - 0.5) * 0.01;
        
        onDriverLocationUpdate({
          lat: mockLat,
          lng: mockLng,
          heading: Math.random() * 360,
          speed: 30 + Math.random() * 20,
          timestamp: Date.now(),
        });
      }
    }, 5000); // Update every 5 seconds

    return () => clearInterval(interval);
  }, [ride, onDriverLocationUpdate]);

  if (!isLoaded) {
    return (
      <div className="w-full h-[500px] bg-gray-100 rounded-lg flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-[#15B46A] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="relative">
      <div ref={mapRef} className="w-full h-[500px] rounded-lg" />

      {/* Floating Info Cards */}
      <AnimatePresence>
        {driverLocation && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="absolute top-4 left-4 right-4 pointer-events-none"
          >
            <Card className="bg-white/95 backdrop-blur-sm shadow-xl pointer-events-auto">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-[#15B46A] to-[#0F9456] rounded-full flex items-center justify-center">
                      <Car className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">
                        {ride.status === 'accepted' ? 'Driver on the way' : 'Heading to destination'}
                      </p>
                      <p className="text-sm text-gray-600">
                        {ride.driver_email}
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    {eta && (
                      <div className="flex items-center gap-2 mb-1">
                        <Clock className="w-4 h-4 text-gray-500" />
                        <span className="font-bold text-[#15B46A] text-lg">{eta}</span>
                      </div>
                    )}
                    {distance && (
                      <p className="text-xs text-gray-600">{distance} away</p>
                    )}
                  </div>
                </div>

                {driverLocation.speed && (
                  <div className="mt-3 pt-3 border-t flex items-center justify-between text-sm">
                    <span className="text-gray-600">Current Speed:</span>
                    <Badge variant="outline">{Math.round(driverLocation.speed)} km/h</Badge>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Legend */}
      <div className="absolute bottom-4 left-4 bg-white rounded-lg shadow-lg p-3">
        <div className="space-y-2 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-[#15B46A]"></div>
            <span>Pickup</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500"></div>
            <span>Dropoff</span>
          </div>
          <div className="flex items-center gap-2">
            <Car className="w-3 h-3 text-[#15B46A]" />
            <span>Driver</span>
          </div>
        </div>
      </div>
    </div>
  );
}