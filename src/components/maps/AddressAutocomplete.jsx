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
  const preventBlur = useRef(false);

  // Update internal value when prop changes
  useEffect(() => {
    if (value !== inputValue) {
      setInputValue(value || '');
    }
  }, [value]);

  useEffect(() => {
    if (!isLoaded || !inputRef.current || !window.google?.maps?.places) {
      return;
    }

    try {
      // Create autocomplete instance
      const autocomplete = new window.google.maps.places.Autocomplete(inputRef.current, {
        types: ['address'],
        componentRestrictions: { country: 'us' }
      });

      autocompleteRef.current = autocomplete;

      // Listen for place selection
      const placeChangedListener = autocomplete.addListener('place_changed', () => {
        const place = autocomplete.getPlace();
        
        if (place && place.geometry && place.formatted_address) {
          const selectedAddress = place.formatted_address;
          
          // Update input value immediately
          setInputValue(selectedAddress);
          
          // Also update the actual input element to ensure it shows
          if (inputRef.current) {
            inputRef.current.value = selectedAddress;
          }
          
          // Prepare location data
          const location = {
            address: selectedAddress,
            lat: place.geometry.location.lat(),
            lng: place.geometry.location.lng(),
            place_id: place.place_id,
          };
          
          // Notify parent component
          if (onPlaceSelected) {
            onPlaceSelected(location);
          }
        }
      });

      // Cleanup
      return () => {
        if (placeChangedListener) {
          window.google.maps.event.removeListener(placeChangedListener);
        }
        if (autocompleteRef.current) {
          window.google.maps.event.clearInstanceListeners(autocompleteRef.current);
        }
      };
    } catch (error) {
      console.error('Error initializing Google Maps Autocomplete:', error);
    }
  }, [isLoaded, onPlaceSelected]);

  const handleInputChange = (e) => {
    setInputValue(e.target.value);
  };

  const handleKeyDown = (e) => {
    // Prevent form submission on Enter
    if (e.key === 'Enter') {
      e.preventDefault();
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
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        className={`pl-10 ${className}`}
        autoComplete="off"
      />
    </div>
  );
}