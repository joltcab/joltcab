import React, { useRef, useEffect, useState } from 'react';
import { Input } from '@/components/ui/input';
import { MapPin } from 'lucide-react';
import { useGoogleMaps } from './GoogleMapLoader';

export default function AddressAutocomplete({ 
  value = "",
  onPlaceSelected, 
  placeholder = "Enter address...",
  className = ""
}) {
  const inputRef = useRef(null);
  const autocompleteRef = useRef(null);
  const [inputValue, setInputValue] = useState(value || '');
  const { isLoaded } = useGoogleMaps();
  const listenerRef = useRef(null);

  // Update internal value when prop changes
  useEffect(() => {
    setInputValue(value || '');
  }, [value]);

  useEffect(() => {
    if (!isLoaded || !inputRef.current || !window.google?.maps?.places) {
      return;
    }

    try {
      // Clean up previous autocomplete if exists
      if (autocompleteRef.current) {
        if (listenerRef.current) {
          window.google.maps.event.removeListener(listenerRef.current);
        }
        window.google.maps.event.clearInstanceListeners(autocompleteRef.current);
      }

      // Create new autocomplete
      autocompleteRef.current = new window.google.maps.places.Autocomplete(inputRef.current, {
        types: ['address'],
        componentRestrictions: { country: 'us' }
      });

      // Add place_changed listener
      listenerRef.current = autocompleteRef.current.addListener('place_changed', () => {
        const place = autocompleteRef.current.getPlace();
        
        if (place && place.geometry && place.formatted_address) {
          const location = {
            address: place.formatted_address,
            lat: place.geometry.location.lat(),
            lng: place.geometry.location.lng(),
            place_id: place.place_id,
          };
          
          // Update input value
          setInputValue(place.formatted_address);
          
          // Call parent callback
          if (onPlaceSelected) {
            onPlaceSelected(location);
          }
        }
      });

      return () => {
        if (listenerRef.current) {
          window.google.maps.event.removeListener(listenerRef.current);
        }
        if (autocompleteRef.current) {
          window.google.maps.event.clearInstanceListeners(autocompleteRef.current);
        }
      };
    } catch (error) {
      console.error('Error initializing Google Maps Autocomplete:', error);
    }
  }, [isLoaded]);

  const handleInputChange = (e) => {
    const newValue = e.target.value;
    setInputValue(newValue);
  };

  const handleInputBlur = () => {
    // If input is empty after blur, reset to prop value
    if (!inputValue && value) {
      setInputValue(value);
    }
  };

  if (!isLoaded) {
    return (
      <div className="relative">
        <MapPin className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
        <Input
          placeholder={placeholder}
          disabled
          value=""
          className={`pl-10 ${className}`}
        />
      </div>
    );
  }

  return (
    <div className="relative">
      <MapPin className="absolute left-3 top-3 w-4 h-4 text-gray-400 pointer-events-none z-10" />
      <Input
        ref={inputRef}
        value={inputValue}
        onChange={handleInputChange}
        onBlur={handleInputBlur}
        placeholder={placeholder}
        className={`pl-10 ${className}`}
        autoComplete="off"
      />
    </div>
  );
}