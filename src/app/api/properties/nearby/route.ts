import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";
import { haversine } from "@/lib/geo";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const lat = parseFloat(searchParams.get("lat") || ""), lng = parseFloat(searchParams.get("lng") || ""), radius = parseFloat(searchParams.get("radius") || "5000");
  if (isNaN(lat) || isNaN(lng) || isNaN(radius)) return NextResponse.json({ error: "Paramètres invalides" }, { status: 400 });
  try {
    const { prisma } = await import("@/lib/prisma");
    const all = await prisma.property.findMany({
      where: { published: true, latitude: { not: null }, longitude: { not: null }, agency: { active: true } },
      select: { id: true, title: true, location: true, pricePerMonth: true, pricePerNight: true, sanitaryControlDate: true, sanitaryScore: true, latitude: true, longitude: true, photos: { take: 1, orderBy: { order: "asc" } }, agency: { select: { name: true } } },
    });
    const nearby = all
      .map((p: any) => ({ ...p, distance: haversine(lat, lng, p.latitude!, p.longitude!) }))
      .filter((p: any) => p.distance <= radius)
      .sort((a: any, b: any) => a.distance - b.distance)
      .slice(0, 20)
      .map((p: any) => ({ id: p.id, title: p.title, location: p.location, pricePerMonth: p.pricePerMonth, pricePerNight: p.pricePerNight, sanitaryControlDate: p.sanitaryControlDate, sanitaryScore: p.sanitaryScore, latitude: p.latitude, longitude: p.longitude, distance: Math.round(p.distance), photos: p.photos, agency: { name: p.agency.name } }));
    return NextResponse.json(nearby);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Erreur interne" }, { status: 500 });
  }
}