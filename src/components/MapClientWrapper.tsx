"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { MapPin } from "lucide-react";
import { useNear } from "@/lib/useNear";
import { isLite } from "@/lib/lite";
import type { MarkerData } from "./PropertyMap";

const PropertyMap = dynamic(() => import("./PropertyMap"), { ssr: false });

/** La carte est la partie la plus lourde de la fiche : elle attend d'être approchée, ou touchée en version légère. */
export function MapClientWrapper(props: { latitude: number; longitude: number; similarMarkers?: MarkerData[] }) {
  const [ref, near] = useNear<HTMLDivElement>();
  const [asked, setAsked] = useState(false);
  const show = asked || (near && !isLite());
  return (
    <div ref={ref} className="isolate flex h-64 items-center justify-center overflow-hidden rounded-2xl border border-gray-200 bg-surface sm:h-80">
      {show ? <PropertyMap {...props} /> : (
        <button type="button" onClick={() => setAsked(true)} className="inline-flex h-12 items-center gap-2 rounded-full bg-ink px-6 text-sm font-semibold text-white">
          <MapPin className="h-4 w-4" /> Afficher la carte
        </button>
      )}
    </div>
  );
}
