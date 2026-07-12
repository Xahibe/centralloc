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

    // Envoi d'email optionnel (si configuré)
    if (process.env.ENABLE_EMAILS === "true") {
      const emailService = (await import("@/lib/emailService")) as any;
      const sendLeadEmail = emailService.sendLeadEmail ?? emailService.default;
      if (typeof sendLeadEmail === "function") {
        await sendLeadEmail({
          to: agency.leadEmail,
          leadCode,
          clientName: data.clientName,
          propertyTitle: property.title,
          agencyName: agency.name,
        });
      }
    }

    return NextResponse.json({ success: true, leadCode }, { status: 201 });
  } catch (error) {
    console.error("Erreur POST /api/leads :", error);
    return NextResponse.json({ error: "Erreur interne du serveur" }, { status: 500 });
  }
}