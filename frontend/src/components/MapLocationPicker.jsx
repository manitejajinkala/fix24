import React, { useEffect, useState, useRef } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { MapPin, Navigation, Compass } from 'lucide-react';

// Custom Pin icon
const pinIcon = L.divIcon({
  className: 'custom-pin',
  html: `
    <div style="
      background-color: #ef4444;
      width: 32px;
      height: 32px;
      border-radius: 50% 50% 50% 0;
      transform: rotate(-45deg);
      display: flex;
      align-items: center;
      justify-content: center;
      border: 2px solid white;
      box-shadow: 0 4px 10px rgba(0,0,0,0.3);
    ">
      <div style="
        width: 10px;
        height: 10px;
        background-color: white;
        border-radius: 50%;
        transform: rotate(45deg);
      "></div>
    </div>
  `,
  iconSize: [32, 32],
  iconAnchor: [16, 32],
});

// Component to handle map click events
const LocationMarker = ({ position, setPosition, onLocationChange }) => {
  const map = useMapEvents({
    click(e) {
      const { lat, lng } = e.latlng;
      setPosition([lat, lng]);
      onLocationChange(lat, lng);
      map.flyTo([lat, lng], map.getZoom());
    },
  });

  return position ? <Marker position={position} icon={pinIcon} /> : null;
};

export const MapLocationPicker = ({ initialLat = 12.9784, initialLng = 77.6412, onLocationChange }) => {
  const [position, setPosition] = useState([initialLat, initialLng]);
  const [detecting, setDetecting] = useState(false);
  const mapRef = useRef(null);

  useEffect(() => {
    onLocationChange(initialLat, initialLng);
  }, []);

  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser');
      return;
    }

    setDetecting(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setPosition([latitude, longitude]);
        onLocationChange(latitude, longitude);
        if (mapRef.current) {
          mapRef.current.flyTo([latitude, longitude], 16);
        }
        setDetecting(false);
      },
      (err) => {
        console.warn('Geolocation error:', err.message);
        // Fallback to default Indiranagar coordinates
        setPosition([12.9784, 77.6412]);
        onLocationChange(12.9784, 77.6412);
        setDetecting(false);
      },
      { enableHighAccuracy: true, timeout: 5000 }
    );
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs text-slate-600 font-medium">
          <MapPin className="w-4 h-4 text-rose-500" />
          <span>Tap anywhere on the map or detect your current GPS</span>
        </div>
        <button
          type="button"
          onClick={handleDetectLocation}
          disabled={detecting}
          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-brand-600 bg-brand-50 hover:bg-brand-100 rounded-md border border-brand-200 transition-colors"
        >
          <Navigation className={`w-3.5 h-3.5 ${detecting ? 'animate-spin' : ''}`} />
          <span>{detecting ? 'Locating...' : 'Use My GPS'}</span>
        </button>
      </div>

      <div className="h-56 w-full rounded-xl overflow-hidden border border-slate-200 shadow-inner relative z-0">
        <MapContainer
          center={position}
          zoom={14}
          scrollWheelZoom={false}
          className="h-full w-full"
          ref={mapRef}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <LocationMarker position={position} setPosition={setPosition} onLocationChange={onLocationChange} />
        </MapContainer>
      </div>

      <div className="flex items-center justify-between text-[11px] text-slate-500 px-1">
        <span>Lat: {position[0].toFixed(5)}</span>
        <span>Lng: {position[1].toFixed(5)}</span>
        <span className="font-medium text-slate-700">Ward 84, Indiranagar</span>
      </div>
    </div>
  );
};
