import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Calcule la distance en mètres entre deux points GPS (formule de Haversine)
function haversine(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371000; // rayon de la Terre en mètres
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

type NearbyProperty = {
  id: string;
  title: string;
  location: string | null;
  pricePerMonth: number | null;
  sanitaryScore: number | null;
  latitude: number | null;
  longitude: number | null;
  distance: number;
  photos: Array<{ url: string | null }>;
  agency: { name: string | null };
};

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const lat = parseFloat(searchParams.get("lat") || "");
  const lng = parseFloat(searchParams.get("lng") || "");
  const radius = parseFloat(searchParams.get("radius") || "5000");

  if (isNaN(lat) || isNaN(lng) || isNaN(radius)) {
    return NextResponse.json({ error: "Paramètres invalides" }, { status: 400 });
  }

  try {
    const allProperties = await prisma.property.findMany({
      where: {
        published: true,
        latitude: { not: null },
        longitude: { not: null },
        agency: { active: true },
      },
      select: {
        id: true,
        title: true,
        location: true,
        pricePerMonth: true,
        sanitaryScore: true,
        latitude: true,
        longitude: true,
        photos: { take: 1, orderBy: { order: "asc" } },
        agency: { select: { name: true } },
      },
    });

    const nearby = allProperties
      .map((property: (typeof allProperties)[number]) => ({
        ...property,
        distance: haversine(lat, lng, property.latitude!, property.longitude!),
      }))
      .filter((property: { distance: number }) => property.distance <= radius)
      .sort((a: { distance: number }, b: { distance: number }) => a.distance - b.distance)
      .slice(0, 20)
      .map((p: { id: string; title: string; location: string | null; pricePerMonth: number | null; sanitaryScore: number | null; latitude: number; longitude: number; distance: number; photos: Array<{ url: string | null }>; agency: { name: string | null } }) => ({
        id: p.id,
        title: p.title,
        location: p.location,
        pricePerMonth: p.pricePerMonth,
        sanitaryScore: p.sanitaryScore,
        latitude: p.latitude,
        longitude: p.longitude,
        distance: Math.round(p.distance),
        photo: p.photos[0]?.url || "/sample.jpg",
        agency: { name: p.agency.name },
      }));

    return NextResponse.json(nearby);
  } catch (error) {
    console.error("Erreur API /api/properties/nearby :", error);
    return NextResponse.json(
      { error: "Erreur interne du serveur" },
      { status: 500 }
    );
  }
}