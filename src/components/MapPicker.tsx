"use client";

import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import { useState } from "react";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

interface MapPickerProps {
  onCoordinatesChange: (lat: number, lng: number) => void;
  initialLat?: number;
  initialLng?: number;
}

function LocationMarker({
  position,
  onSetPosition,
}: {
  position: [number, number] | null;
  onSetPosition: (latlng: { lat: number; lng: number }) => void;
}) {
  useMapEvents({
    click(e) {
      onSetPosition(e.latlng);
    },
  });
  return position ? <Marker position={position} /> : null;
}

export function MapPicker({
  onCoordinatesChange,
  initialLat,
  initialLng,
}: MapPickerProps) {
  const [position, setPosition] = useState<[number, number] | null>(
    initialLat && initialLng ? [initialLat, initialLng] : null
  );

  const handleSetPosition = (latlng: { lat: number; lng: number }) => {
    const newPos: [number, number] = [latlng.lat, latlng.lng];
    setPosition(newPos);
    onCoordinatesChange(latlng.lat, latlng.lng);
  };

  return (
    <div className="h-[300px] rounded-3xl overflow-hidden shadow-sm border border-gray-200">
      <MapContainer
        center={position || [5.36, -4.01]}
        zoom={13}
        scrollWheelZoom={true}
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <LocationMarker position={position} onSetPosition={handleSetPosition} />
      </MapContainer>
      {position && (
        <p className="text-xs text-gray-600 mt-2">
          Coordonnées : {position[0].toFixed(6)}, {position[1].toFixed(6)}
        </p>
      )}
    </div>
  );
}