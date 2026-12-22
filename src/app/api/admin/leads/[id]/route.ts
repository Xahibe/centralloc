import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/**
 * NOTE: ce handler existait sous le mauvais chemin (`/api/admin/leads/id/`)
 * et n'exigeait aucune authentification. Il fait en pratique la même chose
 * que `/api/leads` (création publique d'un lead avec envoi d'e-mails).
 * Comme il est désormais sous `/api/admin/leads/[id]/`, on force une session
 * admin pour tout accès, le temps que la structure soit nettoyée.
 */
export async function POST(request: NextRequest) {
  try {
    const { getServerSession } = await import("next-auth");
    const { authOptions } = await import("@/lib/auth");
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }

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
        clientEmail: data.clientEmail ?? "",
        clientPhone: data.clientPhone,
        desiredDates: data.desiredDates,
        message: data.message,
        leadCode,
        status: "SENT",
      },
    });

    // Envoi des emails (CentralLoc + client)
    const { sendLeadEmails } = await import("@/lib/emailService");
    await sendLeadEmails({
      leadCode,
      clientName: data.clientName,
      clientEmail: data.clientEmail ?? "",
      clientPhone: data.clientPhone,
      desiredDates: data.desiredDates,
      message: data.message,
      propertyTitle: property.title,
      propertyId: property.id,
      agencyName: agency.name,
      agencyEmail: agency.leadEmail,
    });

    const { logAdminAction } = await import("@/lib/auditLog");
    await logAdminAction(session, request, {
      action: "lead.create",
      entity: "Lead",
      entityId: lead.id,
      after: lead as never,
    });

    return NextResponse.json({ success: true, leadCode, leadId: lead.id }, { status: 201 });
  } catch (error) {
    console.error("Erreur POST /api/admin/leads/[id] :", error);
    return NextResponse.json({ error: "Erreur interne du serveur" }, { status: 500 });
  }
}

/** Mise à jour du statut d'une demande : « loué » ou « perdu ». */
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { getServerSession } = await import("next-auth");
    const { authOptions } = await import("@/lib/auth");
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }

    const body = await request.json().catch(() => ({}));
    const status = body.status;
    if (status !== "RENTED" && status !== "LOST") {
      return NextResponse.json({ error: "Statut invalide" }, { status: 400 });
    }

    const monthlyRent = Number(body.monthlyRent);
    const leaseStartDate = new Date(body.leaseStartDate);
    if (
      status === "RENTED" &&
      (!(monthlyRent > 0) || !body.leaseStartDate || isNaN(leaseStartDate.getTime()))
    ) {
      return NextResponse.json({ error: "Loyer et date requis" }, { status: 400 });
    }

    const { prisma } = await import("@/lib/prisma");
    const before = await prisma.lead.findUnique({ where: { id: params.id } });
    if (!before) {
      return NextResponse.json({ error: "Demande introuvable" }, { status: 404 });
    }
    // Seule une demande encore ouverte peut changer de statut.
    if (before.status !== "SENT") {
      return NextResponse.json({ error: "Demande déjà traitée" }, { status: 409 });
    }

    const update = prisma.lead.update({ where: { id: params.id }, data: { status } });
    const lead =
      status === "RENTED"
        ? (
            await prisma.$transaction([
              update,
              prisma.location.create({
                data: { leadId: params.id, monthlyRent, leaseStartDate },
              }),
            ])
          )[0]
        : await update;

    const { logAdminAction } = await import("@/lib/auditLog");
    await logAdminAction(session, request, {
      action: status === "RENTED" ? "lead.rented" : "lead.lost",
      entity: "Lead",
      entityId: lead.id,
      before: { status: before.status },
      after: { status: lead.status },
    });

    return NextResponse.json(lead);
  } catch (error) {
    console.error("Erreur PATCH /api/admin/leads/[id] :", error);
    return NextResponse.json({ error: "Erreur interne du serveur" }, { status: 500 });
  }
}
