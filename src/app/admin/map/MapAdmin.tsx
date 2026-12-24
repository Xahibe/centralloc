"use client";

import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { priceOf } from "@/lib/utils";

// Icônes personnalisées
const greenIcon = new L.Icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const grayIcon = new L.Icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-grey.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

interface MapAdminProps {
  properties: {
    id: string;
    title: string;
    latitude: number;
    longitude: number;
    pricePerMonth: number | null;
    pricePerNight?: number | null;
    sanitaryScore: number;
    published: boolean;
    agency: { name: string };
  }[];
}

export function MapAdmin({ properties }: MapAdminProps) {
  const center: [number, number] = properties.length > 0
    ? [properties[0].latitude, properties[0].longitude]
    : [5.36, -4.01];

  return (
    <MapContainer
      center={center}
      zoom={12}
      scrollWheelZoom={true}
      className="h-full w-full"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {properties.map((p) => (
        <Marker
          key={p.id}
          position={[p.latitude, p.longitude]}
          icon={p.published ? greenIcon : grayIcon}
        >
          <Popup>
            <div className="text-sm">
              <strong>{p.title}</strong>
              <br />
              {p.agency.name} - {priceOf(p).label}/{priceOf(p).unit}
              <br />
              Sanitaire : {p.sanitaryScore}/5
              <br />
              <a
                href={`/property/${p.id}`}
                target="_blank"
                className="text-brand underline"
                rel="noreferrer"
              >
                Voir la fiche
              </a>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}