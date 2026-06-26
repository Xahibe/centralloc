import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  const data = await req.json();
  try {
    const property = await prisma.property.update({
      where: { id: params.id },
      data: {
        agencyId: data.agencyId,
        title: data.title,
        description: data.description,
        type: data.type,
        location: data.location,
        address: data.address,
        latitude: data.latitude,
        longitude: data.longitude,
        area: data.area,
        bedrooms: data.bedrooms,
        bathrooms: data.bathrooms,
        amenities: data.amenities,
        pricePerNight: data.pricePerNight,
        pricePerMonth: data.pricePerMonth,
        sanitaryScore: data.sanitaryScore,
        sanitaryComment: data.sanitaryComment,
        sanitaryControlDate: data.sanitaryControlDate ? new Date(data.sanitaryControlDate) : null,
        published: data.published,
      },
    });
    return NextResponse.json(property);
  } catch (error) {
    return NextResponse.json({ error: "Erreur modification" }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  try {
    await prisma.property.delete({ where: { id: params.id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Erreur suppression" }, { status: 500 });
  }
}