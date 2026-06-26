import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  const data = await req.json();
  try {
    const property = await prisma.property.create({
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
        amenities: data.amenities || [],
        pricePerNight: data.pricePerNight,
        pricePerMonth: data.pricePerMonth,
        sanitaryScore: data.sanitaryScore || 3,
        sanitaryComment: data.sanitaryComment,
        sanitaryControlDate: data.sanitaryControlDate ? new Date(data.sanitaryControlDate) : null,
        published: data.published ?? false,
        // Photos seront ajoutées par une autre route ou via logique d'upload séparée
      },
    });
    return NextResponse.json(property, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Erreur création bien" }, { status: 500 });
  }
}