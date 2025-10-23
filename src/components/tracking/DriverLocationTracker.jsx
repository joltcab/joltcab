import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Navigation, AlertCircle, MapPin, Activity } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function DriverLocationTracker({ isOnline, onLocationUpdate }) {
  const [tracking, setTracking] = useState(false);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [error, setError] = useState(null);
  const [watchId, setWatchId] = useState(null);

  useEffect(() => {
    if (isOnline && !tracking) {
      startTracking();
    } else if (!isOnline && tracking) {
      stopTracking();
    }
  }, [isOnline]);

  const startTracking = () => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser");
      return;
    }

    const id = navigator.geolocation.watchPosition(
      (position) => {
        const location = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          heading: position.coords.heading,
          speed: position.coords.speed,
          accuracy: position.coords.accuracy,
          timestamp: position.timestamp,
        };

        setCurrentLocation(location);
        setError(null);
        setTracking(true);

        // Send to parent component
        if (onLocationUpdate) {
          onLocationUpdate(location);
        }

        // TODO: In production, send to Firebase Realtime Database or WebSocket
        // updateDriverLocationInFirebase(location);
      },
      (err) => {
        setError(err.message);
        setTracking(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 5000,
        maximumAge: 0,
      }
    );

    setWatchId(id);
  };

  const stopTracking = () => {
    if (watchId) {
      navigator.geolocation.clearWatch(watchId);
      setWatchId(null);
      setTracking(false);
    }
  };

  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Navigation className="w-5 h-5 text-[#15B46A]" />
            <h3 className="font-semibold text-gray-900">Location Tracking</h3>
          </div>
          <Badge className={tracking ? "bg-green-500" : "bg-gray-500"}>
            {tracking ? "Active" : "Inactive"}
          </Badge>
        </div>

        {error && (
          <Alert variant="destructive" className="mb-4">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {currentLocation && (
          <div className="space-y-3 mb-4 p-4 bg-gray-50 rounded-lg">
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-gray-600">Latitude</p>
                <p className="font-mono font-semibold">{currentLocation.lat.toFixed(6)}</p>
              </div>
              <div>
                <p className="text-gray-600">Longitude</p>
                <p className="font-mono font-semibold">{currentLocation.lng.toFixed(6)}</p>
              </div>
              {currentLocation.speed !== null && (
                <div>
                  <p className="text-gray-600">Speed</p>
                  <p className="font-semibold">{Math.round(currentLocation.speed * 3.6)} km/h</p>
                </div>
              )}
              <div>
                <p className="text-gray-600">Accuracy</p>
                <p className="font-semibold">{Math.round(currentLocation.accuracy)}m</p>
              </div>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between pt-4 border-t">
          <div>
            <p className="text-sm font-medium text-gray-900">Auto-tracking</p>
            <p className="text-xs text-gray-500">Automatically track when online</p>
          </div>
          <Switch checked={isOnline} disabled />
        </div>

        {!tracking && isOnline && (
          <Button
            onClick={startTracking}
            className="w-full mt-4 bg-[#15B46A] hover:bg-[#0F9456]"
          >
            <Activity className="w-4 h-4 mr-2" />
            Start Tracking
          </Button>
        )}
      </CardContent>
    </Card>
  );
}