import { NextRequest, NextResponse } from "next/server";
import { priceWhere, scoreWhere } from "@/lib/priceFilter";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const { prisma } = await import("@/lib/prisma");
    const { searchParams } = new URL(request.url);

    // Paramètre ids : liste d'IDs séparés par des virgules
    const idsParam = searchParams.get("ids");
    if (idsParam) {
      const ids = idsParam.split(",").slice(0, 100);
      const properties = await prisma.property.findMany({
        where: { id: { in: ids }, published: true, agency: { active: true } },
        include: {
          photos: { orderBy: { order: "asc" }, take: 1 },
          agency: { select: { name: true } },
        },
        orderBy: { createdAt: "desc" },
      });
      return NextResponse.json({ properties, total: properties.length });
    }

    // Filtres classiques
    const location = searchParams.get("location") || undefined;
    const type = searchParams.get("type") || undefined;
    const page = Math.max(1, parseInt(searchParams.get("page") || "1") || 1);
    const limit = Math.min(60, Math.max(1, parseInt(searchParams.get("limit") || "9") || 9));

    const where: any = {
      published: true,
      agency: { active: true },
    };
    if (location) where.location = { contains: location, mode: "insensitive" };
    if (type) where.type = type;
    Object.assign(where, priceWhere(searchParams.get("minPrice"), searchParams.get("maxPrice")), scoreWhere(searchParams.get("sanitaryScore")));

    const [properties, total] = await Promise.all([
      prisma.property.findMany({
        where,
        include: {
          photos: { orderBy: { order: "asc" }, take: 1 },
          agency: { select: { name: true } },
        },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.property.count({ where }),
    ]);

    return NextResponse.json({
      properties,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error("Erreur API /api/properties :", error);
    return NextResponse.json(
      { error: "Erreur interne du serveur" },
      { status: 500 }
    );
  }
}