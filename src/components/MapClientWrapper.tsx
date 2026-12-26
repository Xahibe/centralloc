"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const MapContainer = dynamic(
  () => import("react-leaflet").then((m) => m.MapContainer),
  { ssr: false }
);
const TileLayer = dynamic(
  () => import("react-leaflet").then((m) => m.TileLayer),
  { ssr: false }
);
const Marker = dynamic(
  () => import("react-leaflet").then((m) => m.Marker),
  { ssr: false }
);

interface MarkerData {
  latitude: number;
  longitude: number;
  title: string;
  price: number;
}

export function MapClientWrapper({
  latitude,
  longitude,
  title,
  similarMarkers = [],
}: {
  latitude: number;
  longitude: number;
  title: string;
  similarMarkers?: MarkerData[];
}) {
  const [L, setL] = useState<any>(null);

  useEffect(() => {
    import("leaflet").then((leaflet) => {
      setL(leaflet);
    });
  }, []);

  if (!L) return <div className="h-64 bg-gray-100 rounded-2xl animate-pulse" />;

  const redIcon = L.divIcon({ html: '<div class="pin"></div>', className: "", iconSize: [28, 28], iconAnchor: [14, 34] });
  const blueIcon = L.divIcon({ html: '<div class="pin-soft"></div>', className: "", iconSize: [14, 14], iconAnchor: [7, 7] });

  return (
    <div className="isolate h-64 sm:h-80 rounded-2xl overflow-hidden border border-gray-200">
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
        <Marker position={[latitude, longitude]} icon={redIcon} title={title} alt={title} />
        {similarMarkers.map((m, idx) => (
          <Marker
            key={idx}
            position={[m.latitude, m.longitude]}
            icon={blueIcon}
            title={m.title}
            alt={m.title}
          />
        ))}
      </MapContainer>
    </div>
  );
}