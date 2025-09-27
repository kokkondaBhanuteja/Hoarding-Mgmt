'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';
import MapComponent from './MapComponent';
import { Button } from './ui/button';
import { Input } from './ui/input';
// Import your specific type
import { HoardingListItem } from '@/types/hoarding'; 

enum Status {
  Loading = 'loading',
  Success = 'success',
  Failure = 'failure',
}

const FlexyRouteFinder = () => {
  const [status, setStatus] = useState<Status>(Status.Success);
  const [source, setSource] = useState<string>('');
  const [destination, setDestination] = useState<string>('');
  // Use your HoardingListItem type for the markers state
  const [markers, setMarkers] = useState<HoardingListItem[]>([]);
  const [directions, setDirections] = useState<google.maps.DirectionsResult | null>(null);

  const fetchAllFlexys = async () => {
    setStatus(Status.Loading);
    try {
      const response = await axios.get<{ data: HoardingListItem[] }>('/api/hoardings');
      setMarkers(response.data.data || []);
      setStatus(Status.Success);
    } catch (error) {
      console.error("Failed to fetch flexys:", error);
      setStatus(Status.Failure);
    }
  };

  useEffect(() => {
    fetchAllFlexys();
  }, []);

  const handleRouteSearch = async () => {
    if (!source || !destination) {
      alert("Please enter both a source and a destination.");
      return;
    }

    setStatus(Status.Loading);
    try {
      const directionsService = new window.google.maps.DirectionsService();
      
      const results = await new Promise<google.maps.DirectionsResult>((resolve, reject) => {
        directionsService.route(
          {
            origin: source,
            destination: destination,
            travelMode: window.google.maps.TravelMode.DRIVING,
          },
          (result, status) => {
            if (status === window.google.maps.DirectionsStatus.OK && result) {
              resolve(result);
            } else {
              reject(new Error(`Error fetching directions: ${status}`));
            }
          }
        );
      });

      setDirections(results);

      const sourceCoords = results.routes[0].legs[0].start_location;
      const destCoords = results.routes[0].legs[0].end_location;

      const response = await axios.post<{ data: HoardingListItem[] }>('/api/hoardings/find-in-between', {
        source: [sourceCoords.lng(), sourceCoords.lat()],
        destination: [destCoords.lng(), destCoords.lat()],
      });

      setMarkers(response.data.data || []);
      setStatus(Status.Success);
    } catch (error) {
      console.error("Error during route search:", error);
      alert("Could not find a route. Please check your source and destination.");
      setStatus(Status.Failure);
    }
  };

  const clearRoute = () => {
    setSource('');
    setDestination('');
    setDirections(null);
    fetchAllFlexys();
  };

  return (
    <div className="flex flex-col gap-6">
      <h2 className="text-3xl font-bold tracking-tight">Flexy Route Finder</h2>
      <div className="flex flex-col sm:flex-row gap-4 p-4 border rounded-lg bg-card">
        <Input
          type="text"
          placeholder="Enter starting point"
          value={source}
          onChange={(e) => setSource(e.target.value)}
        />
        <Input
          type="text"
          placeholder="Enter destination"
          value={destination}
          onChange={(e) => setDestination(e.target.value)}
        />
        <Button onClick={handleRouteSearch}>Find Hoardings</Button>
        <Button onClick={clearRoute} variant="outline">Clear</Button>
      </div>

      {status === Status.Loading && <p>Loading...</p>}
      {status === Status.Failure && <p className="text-destructive">Failed to fetch data.</p>}
      {status === Status.Success && (
        <MapComponent
          center={{ lat: 17.9689, lng: 79.5941 }}
          markers={markers}
          directions={directions}
        />
      )}
    </div>
  );
};

export default FlexyRouteFinder;