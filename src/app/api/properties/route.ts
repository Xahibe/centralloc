import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const { prisma } = await import("@/lib/prisma");
    const { searchParams } = new URL(request.url);

    // Paramètre ids : liste d'IDs séparés par des virgules
    const idsParam = searchParams.get("ids");
    if (idsParam) {
      const ids = idsParam.split(",");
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
    const minPrice = searchParams.get("minPrice")
      ? parseFloat(searchParams.get("minPrice")!)
      : undefined;
    const maxPrice = searchParams.get("maxPrice")
      ? parseFloat(searchParams.get("maxPrice")!)
      : undefined;
    const sanitaryScore = searchParams.get("sanitaryScore")
      ? parseInt(searchParams.get("sanitaryScore")!)
      : undefined;
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "9");

    const where: any = {
      published: true,
      agency: { active: true },
    };
    if (location) where.location = { contains: location, mode: "insensitive" };
    if (type) where.type = type;
    if (minPrice !== undefined || maxPrice !== undefined) {
      where.pricePerMonth = {};
      if (minPrice !== undefined) where.pricePerMonth.gte = minPrice;
      if (maxPrice !== undefined) where.pricePerMonth.lte = maxPrice;
    }
    if (sanitaryScore !== undefined && !isNaN(sanitaryScore)) {
      where.sanitaryScore = { gte: sanitaryScore };
    }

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