"use client";

import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { formatPrice } from "@/lib/utils";

// Publié : repère terre cuite. Non publié : point noir.
const greenIcon = L.divIcon({ html: '<div class="pin"></div>', className: "", iconSize: [28, 28], iconAnchor: [14, 34], popupAnchor: [0, -32] });
const grayIcon = L.divIcon({ html: '<div class="pin-soft"></div>', className: "", iconSize: [14, 14], iconAnchor: [7, 7], popupAnchor: [0, -8] });

interface MapAdminProps {
  properties: {
    id: string;
    title: string;
    latitude: number;
    longitude: number;
    pricePerMonth: number;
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
              {p.agency.name} - {formatPrice(p.pricePerMonth)}/mois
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