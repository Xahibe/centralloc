import { NextRequest, NextResponse } from "next/server";
import { priceWhere, scoreWhere } from "@/lib/priceFilter";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim();
  const location = searchParams.get("location") || undefined;
  const type = searchParams.get("type") || undefined;
  const page = Math.max(1, parseInt(searchParams.get("page") || "1") || 1);
  const limit = Math.min(60, Math.max(1, parseInt(searchParams.get("limit") || "9") || 9));

  const where: any = { published: true, agency: { active: true } };
  if (q) where.OR = [{ title: { contains: q, mode: "insensitive" } }, { description: { contains: q, mode: "insensitive" } }, { location: { contains: q, mode: "insensitive" } }];
  if (location) where.location = { contains: location, mode: "insensitive" };
  if (type) where.type = type;
  Object.assign(where, priceWhere(searchParams.get("minPrice"), searchParams.get("maxPrice")), scoreWhere(searchParams.get("sanitaryScore")));

  try {
    const { prisma } = await import("@/lib/prisma");
    const [properties, total] = await Promise.all([
      prisma.property.findMany({
        where,
        include: { photos: { orderBy: { order: "asc" }, take: 1 }, agency: { select: { name: true } } },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.property.count({ where }),
    ]);
    return NextResponse.json({ properties, total, page, totalPages: Math.ceil(total / limit) });
  } catch (error) {
    return NextResponse.json({ error: "Erreur interne" }, { status: 500 });
  }
}