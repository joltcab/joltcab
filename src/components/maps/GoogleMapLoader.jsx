import React, { useEffect, useState } from 'react';
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";

let isGoogleMapsLoading = false;
let googleMapsLoaded = false;

export function useGoogleMaps() {
  const [isLoaded, setIsLoaded] = useState(googleMapsLoaded);
  const [loadError, setLoadError] = useState(null);

  const { data: configs = [] } = useQuery({
    queryKey: ['systemConfigurations'],
    queryFn: () => base44.entities.SystemConfiguration.list(),
  });

  useEffect(() => {
    // If already loaded
    if (window.google && window.google.maps && window.google.maps.places) {
      googleMapsLoaded = true;
      setIsLoaded(true);
      return;
    }

    // If currently loading, wait
    if (isGoogleMapsLoading) {
      const checkInterval = setInterval(() => {
        if (window.google && window.google.maps && window.google.maps.places) {
          googleMapsLoaded = true;
          setIsLoaded(true);
          clearInterval(checkInterval);
        }
      }, 100);
      
      setTimeout(() => clearInterval(checkInterval), 10000);
      return;
    }

    // Start loading
    isGoogleMapsLoading = true;

    // Get Google Maps API key from database
    const googleApiKey = configs.find(c => c.config_key === 'google_maps_api_key')?.config_value;
    
    const API_KEY = googleApiKey || "AIzaSyAg_Cy59g0GfGOGh9bvoDX5kQvqCYmf0NU";

    // Check if script already exists
    const existingScript = document.querySelector('script[src*="maps.googleapis.com"]');
    if (existingScript) {
      const checkInterval = setInterval(() => {
        if (window.google && window.google.maps && window.google.maps.places) {
          googleMapsLoaded = true;
          isGoogleMapsLoading = false;
          setIsLoaded(true);
          clearInterval(checkInterval);
        }
      }, 100);
      
      setTimeout(() => {
        clearInterval(checkInterval);
        isGoogleMapsLoading = false;
      }, 10000);
      return;
    }

    // Create and load script
    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${API_KEY}&libraries=places,geometry,drawing&callback=initGoogleMaps`;
    script.async = true;
    script.defer = true;

    // Global callback
    window.initGoogleMaps = () => {
      if (window.google && window.google.maps && window.google.maps.places) {
        googleMapsLoaded = true;
        isGoogleMapsLoading = false;
        setIsLoaded(true);
      } else {
        isGoogleMapsLoading = false;
        setLoadError(new Error('Google Maps loaded but places library not available'));
      }
    };

    script.onerror = () => {
      isGoogleMapsLoading = false;
      setLoadError(new Error('Failed to load Google Maps'));
    };

    document.head.appendChild(script);

    return () => {
      delete window.initGoogleMaps;
    };
  }, [configs]);

  return { isLoaded, loadError };
}

export default function GoogleMapLoader({ children }) {
  const { isLoaded, loadError } = useGoogleMaps();

  if (loadError) {
    return (
      <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-800">
        <p className="font-semibold">Error loading Google Maps</p>
        <p className="text-sm mt-1">Please check your API key in Admin Panel → Integration Settings</p>
      </div>
    );
  }

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="w-8 h-8 border-4 border-brand border-t-transparent rounded-full animate-spin"></div>
        <span className="ml-3 text-muted-foreground">Loading Google Maps...</span>
      </div>
    );
  }

  return <>{children}</>;
}