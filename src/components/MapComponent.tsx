'use client';

import { useCallback, useState } from 'react';
import { GoogleMap, Marker, InfoWindow, DirectionsRenderer } from '@react-google-maps/api';
import { HoardingListItem } from '@/types/hoarding';
import { useGoogleMaps } from './GoogleMapsProvider'; // Import the hook

interface MapComponentProps {
  markers: HoardingListItem[];
  center: google.maps.LatLngLiteral;
  directions: google.maps.DirectionsResult | null;
}

const MapComponent = ({ markers, center, directions }: MapComponentProps) => {
  const { isLoaded } = useGoogleMaps(); // Use the context hook
  const [activeMarker, setActiveMarker] = useState<HoardingListItem | null>(null);

  const onLoad = useCallback((map: google.maps.Map) => {
    if (!directions && markers.length > 0) {
      const bounds = new window.google.maps.LatLngBounds(center);
      markers.forEach(marker => {
        bounds.extend(new window.google.maps.LatLng(marker.location.coordinates[1], marker.location.coordinates[0]));
      });
      map.fitBounds(bounds);
    }
  }, [center, markers, directions]);

  if (!isLoaded) {
    return <div className="w-full h-[600px] flex items-center justify-center bg-muted rounded-lg">Loading Map...</div>;
  }

  return (
    <div className="h-[600px] w-full rounded-lg overflow-hidden border">
      <GoogleMap
        mapContainerClassName="w-full h-full"
        center={center}
        zoom={10}
        onLoad={onLoad}
      >
        {markers.map((marker) => (
          <Marker
            key={marker._id}
            position={{ lat: marker.location.coordinates[1], lng: marker.location.coordinates[0] }}
            onMouseOver={() => setActiveMarker(marker)}
            onMouseOut={() => setActiveMarker(null)}
          />
        ))}

        {activeMarker && (
          <InfoWindow
            position={{ lat: activeMarker.location.coordinates[1], lng: activeMarker.location.coordinates[0] }}
            onCloseClick={() => setActiveMarker(null)}
          >
            <div className="p-2">
              <h4 className="font-bold">{activeMarker.name}</h4>
              {activeMarker.imageUrl && (
                 <img src={activeMarker.imageUrl} alt={activeMarker.name ?? 'Hoarding image'} className="w-24 h-auto mt-2 rounded" />
              )}
            </div>
          </InfoWindow>
        )}

        {directions && <DirectionsRenderer directions={directions} />}
      </GoogleMap>
    </div>
  );
};

export default MapComponent;