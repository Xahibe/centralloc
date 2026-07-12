import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const propertyId = searchParams.get("propertyId");
  if (!propertyId) return NextResponse.json({ error: "propertyId requis" }, { status: 400 });
  try {
    const { prisma } = await import("@/lib/prisma");
    const reviews = await prisma.review.findMany({
      where: { propertyId },
      include: { lead: { select: { clientName: true } } },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(reviews);
  } catch (error) {
    return NextResponse.json([]);
  }
}

export async function POST(request: NextRequest) {
  const { leadId, rating, comment } = await request.json();
  if (!leadId || !rating || rating < 1 || rating > 5) return NextResponse.json({ error: "Données invalides" }, { status: 400 });
  try {
    const { prisma } = await import("@/lib/prisma");
    const lead = await prisma.lead.findUnique({ where: { id: leadId } });
    if (!lead || lead.status !== "RENTED") return NextResponse.json({ error: "Lead non éligible" }, { status: 400 });
    const existing = await prisma.review.findUnique({ where: { leadId } });
    if (existing) return NextResponse.json({ error: "Avis déjà déposé" }, { status: 409 });
    const review = await prisma.review.create({
      data: { propertyId: lead.propertyId!, leadId, rating, comment },
    });
    return NextResponse.json(review, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Erreur interne" }, { status: 500 });
  }
}