import React, { useEffect, useRef, useState } from "react";
import { Card } from "@/components/ui/card";
import { Loader2, Users, MapPin } from "lucide-react";
import { useGoogleMaps } from "../maps/GoogleMapLoader";

export default function DispatchMap({ mode = "map", drivers = [], trip = null, pickup = null, dropoff = null, onPickupDrag = null }) {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersRef = useRef([]);
  const routeRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const { isLoaded } = useGoogleMaps();

  useEffect(() => {
    if (!isLoaded || !mapRef.current || mapInstanceRef.current) return;

    mapInstanceRef.current = new window.google.maps.Map(mapRef.current, {
      zoom: 13,
      center: { lat: 40.7128, lng: -74.006 },
      mapTypeControl: false,
      fullscreenControl: false,
      streetViewControl: false,
      styles: [{ featureType: "poi", elementType: "labels", stylers: [{ visibility: "off" }] }],
    });

    if (navigator.geolocation && mode === "map") {
      navigator.geolocation.getCurrentPosition((pos) => {
        mapInstanceRef.current.setCenter({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
      });
    }
    setLoading(false);
  }, [isLoaded]);

  useEffect(() => {
    if (!isLoaded || !mapInstanceRef.current) return;
    clearMarkers();

    if (mode === "map") {
      renderDrivers();
    } else if (mode === "newRequest" && pickup) {
      renderNewRequest();
    } else if (mode === "tripDetail" && trip) {
      renderTripDetail();
    }
  }, [isLoaded, mode, drivers, pickup, dropoff, trip]);

  const clearMarkers = () => {
    markersRef.current.forEach((m) => m.setMap(null));
    markersRef.current = [];
    if (routeRef.current) {
      routeRef.current.setMap(null);
      routeRef.current = null;
    }
  };

  const addMarker = (position, icon, label, draggable = false) => {
    const marker = new window.google.maps.Marker({
      position,
      map: mapInstanceRef.current,
      icon: icon ? { path: window.google.maps.SymbolPath.CIRCLE, scale: 10, fillColor: icon, fillOpacity: 1, strokeColor: "#fff", strokeWeight: 2 } : undefined,
      label: label ? { text: label, color: "#fff", fontSize: "12px", fontWeight: "bold" } : undefined,
      draggable,
    });
    markersRef.current.push(marker);
    return marker;
  };

  const renderDrivers = () => {
    drivers.forEach((d) => {
      const marker = new window.google.maps.Marker({
        position: { lat: d.current_lat, lng: d.current_lng },
        map: mapInstanceRef.current,
        icon: { path: window.google.maps.SymbolPath.CIRCLE, scale: 8, fillColor: "#FFD700", fillOpacity: 1, strokeColor: "#000", strokeWeight: 1 },
        title: `${d.driver_name} - ${d.distance_km}km away`,
      });
      const info = new window.google.maps.InfoWindow({
        content: `<div style="font-size:12px"><b>${d.driver_name}</b><br/>Distance: ${d.distance_km} km<br/>ETA: ${d.eta_minutes} min<br/>Rating: ${d.rating || "N/A"}</div>`,
      });
      marker.addListener("click", () => info.open(mapInstanceRef.current, marker));
      markersRef.current.push(marker);
    });

    if (drivers.length > 0) {
      const bounds = new window.google.maps.LatLngBounds();
      drivers.forEach((d) => bounds.extend({ lat: d.current_lat, lng: d.current_lng }));
      mapInstanceRef.current.fitBounds(bounds);
    }
  };

  const renderNewRequest = () => {
    const pMarker = addMarker(pickup, "#15B46A", "A", true);
    pMarker.addListener("dragend", (e) => {
      if (onPickupDrag) {
        onPickupDrag({ lat: e.latLng.lat(), lng: e.latLng.lng() });
      }
    });
    if (dropoff) {
      addMarker(dropoff, "#EF4444", "B", true);
      drawRoute(pickup, dropoff);
    }
    mapInstanceRef.current.setCenter(pickup);
  };

  const renderTripDetail = () => {
    const pLoc = { lat: trip.pickup_lat, lng: trip.pickup_lng };
    const dLoc = { lat: trip.dropoff_lat, lng: trip.dropoff_lng };
    addMarker(pLoc, "#15B46A", "A");
    addMarker(dLoc, "#EF4444", "B");
    drawRoute(pLoc, dLoc);
  };

  const drawRoute = (origin, dest) => {
    const line = new window.google.maps.Polyline({
      path: [origin, dest],
      geodesic: true,
      strokeColor: "#FFD700",
      strokeOpacity: 0.8,
      strokeWeight: 4,
      map: mapInstanceRef.current,
    });
    routeRef.current = line;
    const bounds = new window.google.maps.LatLngBounds();
    bounds.extend(origin);
    bounds.extend(dest);
    mapInstanceRef.current.fitBounds(bounds);
  };

  if (!isLoaded) {
    return (
      <Card className="h-full flex items-center justify-center bg-card">
        <Loader2 className="w-8 h-8 animate-spin text-brand" />
      </Card>
    );
  }

  return (
    <Card className="relative h-full overflow-hidden bg-card border-border">
      <div ref={mapRef} className="w-full h-full" />
      {mode === "map" && drivers.length > 0 && (
        <div className="absolute top-3 right-3 bg-card/90 backdrop-blur px-3 py-1.5 rounded-lg shadow-lg flex items-center gap-2 text-xs">
          <Users className="w-3.5 h-3.5 text-brand" />
          <span className="font-semibold text-foreground">{drivers.length} drivers nearby</span>
        </div>
      )}
      {mode === "map" && drivers.length === 0 && !loading && (
        <div className="absolute top-3 right-3 bg-card/90 backdrop-blur px-3 py-1.5 rounded-lg shadow-lg flex items-center gap-2 text-xs">
          <MapPin className="w-3.5 h-3.5 text-muted-foreground" />
          <span className="text-muted-foreground">No drivers found</span>
        </div>
      )}
    </Card>
  );
}