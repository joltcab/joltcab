import React, { useRef, useEffect, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Pencil, Save, Trash2 } from 'lucide-react';
import { useGoogleMaps } from './GoogleMapLoader';

export default function ZoneDrawer({ 
  center = { lat: 33.7490, lng: -84.3880 },
  existingZones = [],
  onZoneSaved,
  onZoneDeleted,
  height = "600px"
}) {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const drawingManagerRef = useRef(null);
  const overlaysRef = useRef([]);
  const { isLoaded } = useGoogleMaps();
  
  const [drawingMode, setDrawingMode] = useState(false);
  const [currentZone, setCurrentZone] = useState(null);
  const [zoneName, setZoneName] = useState('');
  const [zoneColor, setZoneColor] = useState('#15B46A');

  useEffect(() => {
    if (!isLoaded || !mapRef.current) return;

    // Initialize map
    mapInstanceRef.current = new window.google.maps.Map(mapRef.current, {
      center,
      zoom: 12,
    });

    // Initialize drawing manager
    drawingManagerRef.current = new window.google.maps.drawing.DrawingManager({
      drawingMode: null,
      drawingControl: false,
      polygonOptions: {
        fillColor: zoneColor,
        fillOpacity: 0.3,
        strokeWeight: 2,
        strokeColor: zoneColor,
        clickable: true,
        editable: true,
        zIndex: 1
      }
    });

    drawingManagerRef.current.setMap(mapInstanceRef.current);

    // Listen for polygon complete
    window.google.maps.event.addListener(
      drawingManagerRef.current,
      'polygoncomplete',
      (polygon) => {
        const coordinates = polygon.getPath().getArray().map(latLng => ({
          lat: latLng.lat(),
          lng: latLng.lng()
        }));
        
        setCurrentZone({ polygon, coordinates });
        setDrawingMode(false);
        drawingManagerRef.current.setDrawingMode(null);
      }
    );

    // Load existing zones
    existingZones.forEach(zone => {
      const polygon = new window.google.maps.Polygon({
        paths: zone.coordinates,
        fillColor: zone.color || '#15B46A',
        fillOpacity: 0.3,
        strokeWeight: 2,
        strokeColor: zone.color || '#15B46A',
        clickable: true,
        editable: false,
      });

      polygon.setMap(mapInstanceRef.current);
      overlaysRef.current.push({ polygon, zone });

      // Add click listener to show zone info
      polygon.addListener('click', () => {
        alert(`Zone: ${zone.name}`);
      });
    });

    return () => {
      overlaysRef.current.forEach(({ polygon }) => polygon.setMap(null));
      if (currentZone) currentZone.polygon.setMap(null);
    };
  }, [isLoaded, center, existingZones]);

  const startDrawing = () => {
    setDrawingMode(true);
    if (drawingManagerRef.current) {
      drawingManagerRef.current.setDrawingMode(window.google.maps.drawing.OverlayType.POLYGON);
    }
  };

  const saveZone = () => {
    if (!currentZone || !zoneName) {
      alert('Please draw a zone and enter a name');
      return;
    }

    const zoneData = {
      name: zoneName,
      coordinates: currentZone.coordinates,
      color: zoneColor,
    };

    if (onZoneSaved) {
      onZoneSaved(zoneData);
    }

    // Reset
    currentZone.polygon.setMap(null);
    setCurrentZone(null);
    setZoneName('');
  };

  const cancelDrawing = () => {
    if (currentZone) {
      currentZone.polygon.setMap(null);
      setCurrentZone(null);
    }
    setDrawingMode(false);
    if (drawingManagerRef.current) {
      drawingManagerRef.current.setDrawingMode(null);
    }
    setZoneName('');
  };

  if (!isLoaded) {
    return (
      <Card style={{ height }} className="flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-[#15B46A] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading zone drawer...</p>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <Card className="p-4">
        <div className="flex items-end gap-4">
          <div className="flex-1">
            <Label>Zone Name</Label>
            <Input
              value={zoneName}
              onChange={(e) => setZoneName(e.target.value)}
              placeholder="e.g., Downtown, Airport Area"
            />
          </div>
          
          <div>
            <Label>Zone Color</Label>
            <Input
              type="color"
              value={zoneColor}
              onChange={(e) => setZoneColor(e.target.value)}
              className="w-20 h-10"
            />
          </div>

          {!currentZone && !drawingMode && (
            <Button onClick={startDrawing} className="bg-[#15B46A] hover:bg-[#0F9456]">
              <Pencil className="w-4 h-4 mr-2" />
              Draw Zone
            </Button>
          )}

          {currentZone && (
            <>
              <Button onClick={saveZone} className="bg-green-600 hover:bg-green-700">
                <Save className="w-4 h-4 mr-2" />
                Save
              </Button>
              <Button onClick={cancelDrawing} variant="outline">
                <Trash2 className="w-4 h-4 mr-2" />
                Cancel
              </Button>
            </>
          )}
        </div>
      </Card>

      <div ref={mapRef} style={{ height, width: '100%' }} className="rounded-xl shadow-lg" />

      {drawingMode && (
        <Card className="p-4 bg-blue-50 border-blue-200">
          <p className="text-sm text-blue-800">
            🖊️ Click on the map to start drawing your zone. Click on the starting point to complete the polygon.
          </p>
        </Card>
      )}
    </div>
  );
}