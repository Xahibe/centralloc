import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const propertyId = searchParams.get("propertyId");
  if (!propertyId) return NextResponse.json({ error: "propertyId requis" }, { status: 400 });

  const slots = await prisma.visitSlot.findMany({
    where: { propertyId, available: true, date: { gte: new Date() } },
    orderBy: { date: "asc" },
  });
  return NextResponse.json(slots);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { slotId, leadId } = body;
  if (!slotId || !leadId) return NextResponse.json({ error: "slotId et leadId requis" }, { status: 400 });

  const slot = await prisma.visitSlot.findUnique({ where: { id: slotId } });
  if (!slot || !slot.available) return NextResponse.json({ error: "Créneau non disponible" }, { status: 409 });

  const updated = await prisma.visitSlot.update({
    where: { id: slotId },
    data: { available: false, leadId },
  });

  return NextResponse.json(updated);
}