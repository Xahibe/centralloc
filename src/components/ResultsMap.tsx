"use client";

import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";

export interface MapPoint {
  id: string;
  title: string;
  latitude: number;
  longitude: number;
  price: string;
}

/** Carte des résultats : le loyer est écrit directement sur chaque repère. */
export function ResultsMap({ points }: { points: MapPoint[] }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let map: any;
    let cancelled = false;
    import("leaflet").then(({ default: L }) => {
      if (cancelled || !ref.current || points.length === 0) return;
      map = L.map(ref.current, { scrollWheelZoom: false });
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(map);
      points.forEach((p) => {
        // textContent : les textes saisis ne sont jamais interprétés comme du HTML.
        const label = document.createElement("span");
        label.className = "inline-block -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full bg-brand px-2.5 py-1 text-xs font-bold text-white shadow-md";
        label.textContent = p.price;
        const link = document.createElement("a");
        link.href = `/property/${p.id}`;
        link.textContent = p.title;
        L.marker([p.latitude, p.longitude], { icon: L.divIcon({ html: label, className: "", iconSize: [0, 0] }), title: p.title })
          .bindPopup(link)
          .addTo(map);
      });
      map.fitBounds(points.map((p) => [p.latitude, p.longitude] as [number, number]), { padding: [40, 40], maxZoom: 15 });
    });
    return () => {
      cancelled = true;
      map?.remove();
    };
  }, [points]);

  return <div ref={ref} className="isolate h-[60vh] w-full overflow-hidden rounded-2xl border border-zinc-200 bg-gray-100 lg:h-[70vh]" />;
}
