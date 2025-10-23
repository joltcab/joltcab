import React, { useRef, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { useGoogleMaps } from './GoogleMapLoader';

export default function RouteMap({ 
  pickup,
  dropoff,
  height = "400px",
  onRouteCalculated 
}) {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const directionsRendererRef = useRef(null);
  const { isLoaded } = useGoogleMaps();

  useEffect(() => {
    if (!isLoaded || !mapRef.current || !pickup || !dropoff) return;
    if (!window.google?.maps?.DirectionsService) return;

    try {
      // Initialize map
      mapInstanceRef.current = new window.google.maps.Map(mapRef.current, {
        zoom: 12,
        center: pickup,
      });

      // Initialize directions renderer
      directionsRendererRef.current = new window.google.maps.DirectionsRenderer({
        map: mapInstanceRef.current,
        suppressMarkers: false,
      });

      // Calculate route
      const directionsService = new window.google.maps.DirectionsService();
      directionsService.route(
        {
          origin: pickup,
          destination: dropoff,
          travelMode: window.google.maps.TravelMode.DRIVING,
        },
        (result, status) => {
          if (status === 'OK' && result) {
            directionsRendererRef.current.setDirections(result);
            
            if (onRouteCalculated && result.routes[0]?.legs[0]) {
              const route = result.routes[0].legs[0];
              onRouteCalculated({
                distance: route.distance.value / 1000, // km
                duration: route.duration.value / 60, // minutes
                distanceText: route.distance.text,
                durationText: route.duration.text,
              });
            }
          } else {
            console.error('Directions request failed:', status);
          }
        }
      );
    } catch (error) {
      console.error('Error initializing route map:', error);
    }

    return () => {
      if (directionsRendererRef.current) {
        directionsRendererRef.current.setMap(null);
      }
    };
  }, [isLoaded, pickup, dropoff, onRouteCalculated]);

  if (!isLoaded) {
    return (
      <Card style={{ height }} className="flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-[#15B46A] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading route...</p>
        </div>
      </Card>
    );
  }

  return <div ref={mapRef} style={{ height, width: '100%' }} className="rounded-xl shadow-lg" />;
}