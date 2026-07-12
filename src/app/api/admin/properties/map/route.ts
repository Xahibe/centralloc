import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { prisma } = await import("@/lib/prisma");
    const properties = await prisma.property.findMany({
      where: { latitude: { not: null }, longitude: { not: null } },
      select: { id: true, title: true, latitude: true, longitude: true, pricePerMonth: true, sanitaryScore: true, published: true, agency: { select: { name: true } } },
    });
    return NextResponse.json(properties);
  } catch (error) {
    return NextResponse.json([]);
  }
}