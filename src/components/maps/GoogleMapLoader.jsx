import React, { useEffect, useState } from 'react';
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";

export function useGoogleMaps() {
  const [isLoaded, setIsLoaded] = useState(false);
  const [loadError, setLoadError] = useState(null);

  const { data: configs = [] } = useQuery({
    queryKey: ['systemConfigurations'],
    queryFn: () => base44.entities.SystemConfiguration.list(),
  });

  useEffect(() => {
    if (window.google && window.google.maps && window.google.maps.places) {
      setIsLoaded(true);
      return;
    }

    // Get Google Maps API key from database
    const googleApiKey = configs.find(c => c.config_key === 'google_maps_api_key')?.config_value;
    
    if (!googleApiKey) {
      console.warn('Google Maps API key not configured in Integration Settings.');
    }

    const API_KEY = googleApiKey || "AIzaSyAg_Cy59g0GfGOGh9bvoDX5kQvqCYmf0NU";

    // Check if script already exists
    const existingScript = document.querySelector('script[src*="maps.googleapis.com"]');
    if (existingScript) {
      // Wait for it to load
      const checkGoogleMaps = setInterval(() => {
        if (window.google && window.google.maps && window.google.maps.places) {
          setIsLoaded(true);
          clearInterval(checkGoogleMaps);
        }
      }, 100);
      
      setTimeout(() => clearInterval(checkGoogleMaps), 10000); // Timeout after 10s
      return;
    }

    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${API_KEY}&libraries=places,geometry,drawing&callback=initGoogleMaps`;
    script.async = true;
    script.defer = true;

    // Global callback
    window.initGoogleMaps = () => {
      if (window.google && window.google.maps && window.google.maps.places) {
        setIsLoaded(true);
      } else {
        setLoadError(new Error('Google Maps loaded but places library not available'));
      }
    };

    script.onerror = () => {
      setLoadError(new Error('Failed to load Google Maps'));
    };

    document.head.appendChild(script);

    return () => {
      // Cleanup callback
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
        <div className="w-8 h-8 border-4 border-[#15B46A] border-t-transparent rounded-full animate-spin"></div>
        <span className="ml-3 text-gray-600">Loading Google Maps...</span>
      </div>
    );
  }

  return <>{children}</>;
}