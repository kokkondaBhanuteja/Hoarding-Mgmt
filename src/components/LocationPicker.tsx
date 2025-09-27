"use client";

import React, { useState, useCallback } from "react";
import { GoogleMap, Marker } from "@react-google-maps/api";
import { useGoogleMaps } from "./GoogleMapsProvider"; // Import and use the hook

interface LocationPickerProps {
  onLocationChange: (lat: number, lng: number) => void;
  currentLocation: { lat: number; lng: number } | null;
}

const LocationPicker = ({
  onLocationChange,
  currentLocation,
}: LocationPickerProps) => {
  // Remove the useJsApiLoader call and use the context instead
  const { isLoaded } = useGoogleMaps();

  const [markerPosition, setMarkerPosition] = useState(currentLocation);

  const handleMapClick = useCallback(
    (event: google.maps.MapMouseEvent) => {
      if (event.latLng) {
        const lat = event.latLng.lat();
        const lng = event.latLng.lng();
        setMarkerPosition({ lat, lng });
        onLocationChange(lat, lng);
      }
    },
    [onLocationChange]
  );

  // Add an effect to update the marker when the current location prop changes
  React.useEffect(() => {
    if (currentLocation) {
      setMarkerPosition(currentLocation);
    }
  }, [currentLocation]);


  if (!isLoaded) {
    return (
      <div className="h-96 w-full flex items-center justify-center bg-muted rounded-lg">
        Loading Map...
      </div>
    );
  }

  return (
    <div className="h-96 w-full rounded-lg overflow-hidden border">
      <GoogleMap
        mapContainerClassName="w-full h-full"
        center={markerPosition || currentLocation || { lat: 17.385, lng: 78.4867 }}
        zoom={12}
        onClick={handleMapClick}
      >
        {markerPosition && <Marker position={markerPosition} />}
      </GoogleMap>
    </div>
  );
};

export default LocationPicker;