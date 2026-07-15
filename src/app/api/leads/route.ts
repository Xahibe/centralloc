import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const { prisma } = await import("@/lib/prisma");
    const { leadSchema } = await import("@/lib/validations");
    const { randomUUID } = await import("crypto");

    const body = await request.json();
    const validation = leadSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json({ error: "Données invalides" }, { status: 400 });
    }
    const data = validation.data;

    const property = await prisma.property.findUnique({ where: { id: data.propertyId } });
    if (!property) return NextResponse.json({ error: "Propriété introuvable" }, { status: 400 });

    const agency = await prisma.agency.findUnique({ where: { id: data.agencyId } });
    if (!agency || !agency.active) return NextResponse.json({ error: "Agence introuvable" }, { status: 400 });

    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    const random = randomUUID().slice(0, 4).toUpperCase();
    const leadCode = `LEAD-${dateStr}-${random}`;

    // Créer le lead avec clientEmail toujours une chaîne (vide si non fourni)
    const lead = await prisma.lead.create({
      data: {
        propertyId: data.propertyId,
        agencyId: data.agencyId,
        clientName: data.clientName,
        clientEmail: data.clientEmail || "", // ← correction
        clientPhone: data.clientPhone || "",
        desiredDates: data.desiredDates || "",
        message: data.message || "",
        leadCode,
        status: "SENT",
      },
    });

    // Envoi des emails (CentralLoc + client)
    const { sendLeadEmails } = await import("@/lib/emailService");
    await sendLeadEmails({
      leadCode,
      clientName: data.clientName,
      clientEmail: data.clientEmail || "",
      clientPhone: data.clientPhone || "",
      desiredDates: data.desiredDates || "",
      message: data.message || "",
      propertyTitle: property.title,
      propertyId: property.id,
      agencyName: agency.name,
      agencyEmail: agency.leadEmail,
    });

    return NextResponse.json({ success: true, leadCode }, { status: 201 });
  } catch (error) {
    console.error("Erreur POST /api/leads :", error);
    return NextResponse.json({ error: "Erreur interne du serveur" }, { status: 500 });
  }
}