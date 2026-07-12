import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const propertyId = searchParams.get("propertyId");
  if (!propertyId) return NextResponse.json({ error: "propertyId requis" }, { status: 400 });
  try {
    const { prisma } = await import("@/lib/prisma");
    const slots = await prisma.visitSlot.findMany({
      where: { propertyId, available: true, date: { gte: new Date() } },
      orderBy: { date: "asc" },
    });
    return NextResponse.json(slots);
  } catch (error) {
    return NextResponse.json([]);
  }
}

export async function POST(request: NextRequest) {
  const { slotId, leadId } = await request.json();
  if (!slotId || !leadId) return NextResponse.json({ error: "slotId et leadId requis" }, { status: 400 });
  try {
    const { prisma } = await import("@/lib/prisma");
    const slot = await prisma.visitSlot.findUnique({ where: { id: slotId } });
    if (!slot || !slot.available) return NextResponse.json({ error: "Créneau non disponible" }, { status: 409 });
    const updated = await prisma.visitSlot.update({ where: { id: slotId }, data: { available: false, leadId } });
    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json({ error: "Erreur interne" }, { status: 500 });
  }
}