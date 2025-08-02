import React, { useEffect, useRef, useState, useMemo } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

// Default Leaflet Icon
const DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

L.Marker.prototype.options.icon = DefaultIcon;

// Custom icons
const customerIcon = L.icon({
  iconUrl: '/pin.png',
  iconSize: [40, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

const driverIcon = L.icon({
  iconUrl: '/driverlocation.png',
  iconSize: [40, 40],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

// Driver interface for type safety
interface Driver {
  id: string;
  name: string;
  location: [number, number];
  phone?: string;
  status?: string;
  vehicle?: string;
  rating?: number;
  address?: string;
}

interface MapsProps {
  onMapClick?: (latlng: [number, number]) => void;
  customerLocation?: any[];
  customerAddress?: string;
  drivers?: Driver[];
  onAssignDriver?: (driver: Driver) => void;
}

export const Maps: React.FC<MapsProps> = ({
  onMapClick,
  customerLocation,
  customerAddress,
  drivers = [],
  onAssignDriver,
}) => {
  const mapRef = useRef<L.Map | null>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const markersRef = useRef<Map<string, L.Marker>>(new Map());
  const [isMapInitialized, setIsMapInitialized] = useState(false);

  // Default fallback position if no location is provided
  const defaultPosition: [number, number] = [
    27.708013933029257, 85.33107842006896,
  ];

  // Memoize the initial position to prevent unnecessary recalculations
  const initialPosition = useMemo(() => {
    // Validate customerLocation before using it
    if (
      customerLocation &&
      Array.isArray(customerLocation) &&
      customerLocation.length === 2 &&
      !isNaN(customerLocation[0]) &&
      !isNaN(customerLocation[1])
    ) {
      console.log(
        'Using customer location as initial position:',
        customerLocation
      );
      return customerLocation as [number, number];
    }

    console.log('Using default position:', defaultPosition);
    return defaultPosition;
  }, []); // Empty dependency array as this should only calculate once

  // Initialize map only once after component mount
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) {
      console.log(
        'Map initialization skipped - container missing or map already exists'
      );
      return;
    }

    try {
      // Force container to have dimensions before map initialization
      if (mapContainerRef.current) {
        mapContainerRef.current.style.height = '500px';
        mapContainerRef.current.style.width = '100%';
      }

      // Validate initial position before creating map
      if (isNaN(initialPosition[0]) || isNaN(initialPosition[1])) {
        console.error('Invalid initial position for map:', initialPosition);
        return;
      }

      console.log('Initializing map with position:', initialPosition);

      // Initialize the map
      const map = L.map(mapContainerRef.current).setView(
        initialPosition as [number, number],
        13
      );
      mapRef.current = map;

      // Add the tile layer
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
      }).addTo(map);

      // Add click handler if provided
      if (onMapClick) {
        map.on('click', (e: L.LeafletMouseEvent) => {
          const { lat, lng } = e.latlng;
          onMapClick([lat, lng]);
        });
      }

      // Fix any rendering issues
      setTimeout(() => {
        if (mapRef.current) {
          mapRef.current.invalidateSize();
        }
      }, 100);

      setIsMapInitialized(true);

      console.log('Map initialized successfully');
    } catch (error) {
      console.error('Error initializing map:', error);
    }

    // Cleanup on unmount
    return () => {
      if (mapRef.current) {
        console.log('Cleaning up map');
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []); // Empty dependency array means this effect runs once on mount

  // Handle customer location changes - add/update customer marker
  useEffect(() => {
    if (!isMapInitialized || !mapRef.current) return;

    // Reference to the customer marker
    const customerMarkerId = 'customer';
    const existingCustomerMarker = markersRef.current.get(customerMarkerId);

    // Remove existing customer marker if it exists
    if (existingCustomerMarker) {
      existingCustomerMarker.remove();
      markersRef.current.delete(customerMarkerId);
    }

    // Add Customer Marker if location is available and valid
    if (
      customerLocation &&
      Array.isArray(customerLocation) &&
      customerLocation.length === 2 &&
      !isNaN(customerLocation[0]) &&
      !isNaN(customerLocation[1])
    ) {
      console.log('Adding customer marker at:', customerLocation);

      try {
        const marker = L.marker(customerLocation as [number, number], {
          icon: customerIcon,
        })
          .addTo(mapRef.current)
          .bindPopup(`Customer Location: ${customerAddress || 'Unknown'}`);

        markersRef.current.set(customerMarkerId, marker);
      } catch (error) {
        console.error('Error adding customer marker:', error);
      }
    } else {
      console.log(
        'Invalid customer location, skipping marker:',
        customerLocation
      );
    }
  }, [isMapInitialized, customerLocation, customerAddress]);

  // Handle driver location changes - add/update driver markers
  useEffect(() => {
    if (!isMapInitialized || !mapRef.current) return;

    // Get all current driver IDs for comparison
    const currentDriverIds = new Set(drivers.map((driver) => driver.id));

    // Remove markers for drivers that no longer exist
    markersRef.current.forEach((marker, id) => {
      if (id !== 'customer' && !currentDriverIds.has(id)) {
        marker.remove();
        markersRef.current.delete(id);
      }
    });

    // Add or update markers for each driver
    drivers.forEach((driver, index) => {
      const driverId = driver.id;
      const existingMarker = markersRef.current.get(driverId);

      // Create custom popup content with driver details and assign button
      const createPopupContent = () => {
        const popupContent = document.createElement('div');
        popupContent.innerHTML = `
          <div style="min-width: 200px;">
            <h3 style="margin: 0 0 5px 0; font-weight: bold;">Driver - ${index + 1} Location</h3>
            <h3 style="margin: 0 0 5px 0; font-weight: bold;">${driver.name}</h3>
            ${driver.phone ? `<p style="margin: 0 0 5px 0;"><strong>Phone:</strong> ${driver.phone}</p>` : ''}
            ${driver.address ? `<p style="margin: 0 0 5px 0;"><strong>Address:</strong> ${driver.address}</p>` : ''}
            ${driver.vehicle ? `<p style="margin: 0 0 5px 0;"><strong>Vehicle:</strong> ${driver.vehicle}</p>` : ''}
            ${driver.rating ? `<p style="margin: 0 0 5px 0;"><strong>Rating:</strong> ${driver.rating}/5</p>` : ''}
          </div>
        `;

        // Add assign button if callback is provided
        if (onAssignDriver) {
          const assignButton = document.createElement('button');
          assignButton.innerText = 'Assign Order';
          assignButton.style.padding = '8px 12px';
          assignButton.style.marginTop = '10px';
          assignButton.style.backgroundColor = '#4CAF50';
          assignButton.style.color = 'white';
          assignButton.style.border = 'none';
          assignButton.style.borderRadius = '4px';
          assignButton.style.cursor = 'pointer';

          assignButton.addEventListener('click', () => {
            onAssignDriver(driver);
          });

          popupContent.appendChild(assignButton);
        }

        return popupContent;
      };

      if (existingMarker) {
        // Update existing marker position
        existingMarker.setLatLng(driver.location);

        // Update popup content
        existingMarker.getPopup()?.setContent(createPopupContent());
      } else {
        // Create new marker
        const marker = L.marker(driver.location, { icon: driverIcon })
          .addTo((mapRef as any)?.current)
          .bindPopup(createPopupContent());

        markersRef.current.set(driverId, marker);
      }
    });
  }, [isMapInitialized, drivers, onAssignDriver]);

  // Recenter map when customer location changes significantly
  useEffect(() => {
    if (
      !isMapInitialized ||
      !mapRef.current ||
      !customerLocation ||
      customerLocation.length !== 2
    )
      return;

    // Only pan to new location if it's substantially different
    const currentCenter = mapRef.current.getCenter();
    const [lat, lng] = customerLocation;

    const distance = L.latLng(currentCenter.lat, currentCenter.lng).distanceTo(
      L.latLng(lat, lng)
    );

    // If the new location is more than 500 meters away, pan to it
    if (distance > 500) {
      mapRef.current.panTo([lat, lng]);
    }
  }, [isMapInitialized, customerLocation]);

  return (
    <div
      id="map-parent"
      style={{ width: '100%', height: '500px', position: 'relative' }}
    >
      <div
        ref={mapContainerRef}
        id="map-container"
        style={{
          height: '100%',
          width: '100%',
          position: 'absolute',
          top: 0,
          left: 0,
        }}
      />
    </div>
  );
};
