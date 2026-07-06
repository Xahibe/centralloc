import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { leadSchema } from "@/lib/validations";
import { randomUUID } from "crypto";
export const dynamic = "force-dynamic";


export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validation = leadSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: "Données invalides", details: validation.error.flatten() },
        { status: 400 }
      );
    }

    const data = validation.data;

    // Vérifier que la propriété et l'agence existent
    const property = await prisma.property.findUnique({
      where: { id: data.propertyId },
    });
    if (!property) {
      return NextResponse.json(
        { error: "Propriété introuvable" },
        { status: 400 }
      );
    }

    const agency = await prisma.agency.findUnique({
      where: { id: data.agencyId },
    });
    if (!agency || !agency.active) {
      return NextResponse.json(
        { error: "Agence introuvable ou inactive" },
        { status: 400 }
      );
    }

    // Générer un code lead unique
    const now = new Date();
    const dateStr = now.toISOString().slice(0, 10).replace(/-/g, "");
    const random = randomUUID().slice(0, 4).toUpperCase();
    const leadCode = `LEAD-${dateStr}-${random}`;

    const lead = await prisma.lead.create({
      data: {
        propertyId: data.propertyId,
        agencyId: data.agencyId,
        clientName: data.clientName,
        clientEmail: data.clientEmail,
        clientPhone: data.clientPhone,
        desiredDates: data.desiredDates,
        message: data.message,
        leadCode,
        status: "SENT",
      },
    });

    return NextResponse.json({ success: true, leadCode }, { status: 201 });
  } catch (error) {
    console.error("Erreur API /api/leads :", error);
    return NextResponse.json(
      { error: "Erreur interne du serveur" },
      { status: 500 }
    );
  }
}