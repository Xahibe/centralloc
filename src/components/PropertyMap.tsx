"use client";

import { MapContainer, Marker, TileLayer } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

export interface MarkerData {
  latitude: number;
  longitude: number;
  title: string;
  price: number;
}

export default function PropertyMap({
  latitude,
  longitude,
  similarMarkers = [],
}: {
  latitude: number;
  longitude: number;
  similarMarkers?: MarkerData[];
}) {
  const redIcon = L.divIcon({ html: '<div class="pin"></div>', className: "", iconSize: [28, 28], iconAnchor: [14, 34] });
  const blueIcon = L.divIcon({ html: '<div class="pin-soft"></div>', className: "", iconSize: [14, 14], iconAnchor: [7, 7] });

  return (
          <MapContainer
        center={[latitude, longitude]}
        zoom={15}
        scrollWheelZoom={false}
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Marker position={[latitude, longitude]} icon={redIcon} />
        {similarMarkers.map((m, idx) => (
          <Marker
            key={idx}
            position={[m.latitude, m.longitude]}
            icon={blueIcon}
          />
        ))}
      </MapContainer>
  );
}