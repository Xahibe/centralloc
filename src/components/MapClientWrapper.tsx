"use client";

import dynamic from "next/dynamic";

const MapClient = dynamic(
  () => import("@/components/MapClient").then((mod) => mod.MapClient),
  { ssr: false }
);

interface MapClientWrapperProps {
  latitude: number;
  longitude: number;
  title: string;
}

export function MapClientWrapper({ latitude, longitude, title }: MapClientWrapperProps) {
  if (!latitude || !longitude) return null;
  return <MapClient latitude={latitude} longitude={longitude} title={title} />;
}