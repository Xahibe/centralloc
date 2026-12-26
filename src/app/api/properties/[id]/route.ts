import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(request: Request, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  try {
    const { prisma } = await import("@/lib/prisma");
    const property = await prisma.property.findUnique({
      where: { id: params.id },
      include: {
        photos: { orderBy: { order: "asc" } },
        agency: { select: { id: true, name: true, logoUrl: true, phone: true, contactEmail: true } },
        availability: { where: { date: { gte: new Date() }, status: "UNAVAILABLE" }, select: { date: true } },
      },
    });
    if (!property || !property.published) {
      return NextResponse.json({ error: "Propriété non trouvée" }, { status: 404 });
    }
    return NextResponse.json(property);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Erreur interne" }, { status: 500 });
  }
}