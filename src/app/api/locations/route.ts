import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim() || "";
  if (q.length < 2) return NextResponse.json([]);
  try {
    const { prisma } = await import("@/lib/prisma");
    const locations = await prisma.$queryRaw<{ location: string }[]>`
      SELECT DISTINCT location FROM "Property"
      WHERE published = true AND location ILIKE ${"%" + q + "%"}
      LIMIT 5
    `;
    return NextResponse.json(locations.map((l) => l.location));
  } catch (error) {
    return NextResponse.json([]);
  }
}