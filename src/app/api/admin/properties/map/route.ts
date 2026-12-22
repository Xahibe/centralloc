import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const { prisma } = await import("@/lib/prisma");
    const { getServerSession } = await import("next-auth");
    const { authOptions } = await import("@/lib/auth");
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }

    const properties = await prisma.property.findMany({
      where: { latitude: { not: null }, longitude: { not: null } },
      select: {
        id: true,
        title: true,
        latitude: true,
        longitude: true,
        pricePerMonth: true,
        sanitaryScore: true,
        published: true,
        agency: { select: { name: true } },
      },
    });
    return NextResponse.json(properties);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Erreur interne" }, { status: 500 });
  }
}
