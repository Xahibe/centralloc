import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { prisma } from "@/lib/prisma";
import { leadSchema } from "@/lib/validations";
import { sendLeadEmails } from "@/lib/emailService";
import { notifyAdmins } from "@/lib/push";
import { tooManyFromIp, tooManyLeads } from "@/lib/leadGuard";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

const BUSY = "Trop de demandes en peu de temps. Réessayez plus tard ou appelez l’établissement.";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    // Champ invisible : seul un robot le remplit. On lui répond comme si tout allait bien.
    if (body?.website) return NextResponse.json({ success: true }, { status: 201 });

    const validation = leadSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json({ error: validation.error.issues[0]?.message || "Données invalides" }, { status: 400 });
    }
    const data = validation.data;

    const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
    if (tooManyFromIp(ip)) return NextResponse.json({ error: BUSY }, { status: 429 });

    const property = await prisma.property.findUnique({ where: { id: data.propertyId }, include: { agency: true } });
    if (!property || !property.published || !property.agency.active) {
      return NextResponse.json({ error: "Ce bien n’est plus proposé." }, { status: 400 });
    }
    const agency = property.agency;
    const clientEmail = data.clientEmail || "";
    const clientPhone = data.clientPhone || "";
    if (await tooManyLeads(clientEmail, clientPhone)) return NextResponse.json({ error: BUSY }, { status: 429 });

    const desiredDates = data.checkIn || data.checkOut ? `${frDate(data.checkIn)} → ${frDate(data.checkOut)}` : "";
    const leadCode = `LEAD-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${randomUUID().slice(0, 4).toUpperCase()}`;
    const lead = await prisma.lead.create({
      data: {
        propertyId: property.id, agencyId: agency.id, clientName: data.clientName, clientEmail, clientPhone,
        desiredDates, message: data.message || "", leadCode, status: "SENT",
      },
    });

    // Ni nom ni téléphone dans la notification : elle s'affiche écran verrouillé.
    const pushed = notifyAdmins({
      title: "Nouvelle demande", body: desiredDates ? `${property.title}\n${desiredDates}` : property.title, url: "/admin/leads", tag: leadCode,
    });
    const emailSent = await sendLeadEmails({
      leadCode, clientName: data.clientName, clientEmail, clientPhone, desiredDates, message: data.message || "",
      propertyTitle: property.title, propertyId: property.id, agencyName: agency.name, agencyEmail: agency.leadEmail,
    });
    await pushed;
    if (emailSent) await prisma.lead.update({ where: { id: lead.id }, data: { emailSent } });

    return NextResponse.json({ success: true, leadCode }, { status: 201 });
  } catch (error) {
    console.error("Erreur POST /api/leads :", error);
    return NextResponse.json({ error: "Erreur interne du serveur" }, { status: 500 });
  }
}

const frDate = (d?: string) => (d ? d.split("-").reverse().join("/") : "?");
