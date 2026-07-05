import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
export const dynamic = "force-dynamic";
function haversine(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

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
      .map((property: any) => ({
        ...property,
        distance: haversine(lat, lng, property.latitude as number, property.longitude as number),
      }))
      .filter((property: any) => property.distance <= radius)
      .sort((a: any, b: any) => a.distance - b.distance)
      .slice(0, 20)
      .map((p: any) => ({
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