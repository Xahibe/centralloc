"use client";

import dynamic from "next/dynamic";

// Leaflet a besoin du navigateur : ce chargement doit partir d'un composant client.
export const MapAdmin = dynamic(() => import("./MapAdmin").then((m) => m.MapAdmin), { ssr: false });
