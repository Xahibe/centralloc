import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const DAY = 24 * 60 * 60 * 1000;

/** Une ligne par nuit, à midi UTC comme dans la fiche du bien ; le jour du départ reste libre. */
function stayNights(propertyId: string, from: Date, to: Date) {
  const nights = Math.round((to.getTime() - from.getTime()) / DAY);
  return Array.from({ length: nights }, (_, i) => {
    const date = new Date(from.getTime() + i * DAY);
    date.setUTCHours(12, 0, 0, 0);
    return { propertyId, date, status: "UNAVAILABLE" as const };
  });
}

/** Mise à jour du statut d'une demande : « loué » ou « perdu ». */
export async function PATCH(
  request: NextRequest,
  props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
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

    // Deux cas : location au mois (loyer + début) ou séjour (montant total + arrivée + départ).
    const isStay = body.stayTotal != null;
    const amount = Number(isStay ? body.stayTotal : body.monthlyRent);
    const leaseStartDate = new Date(body.leaseStartDate);
    const leaseEndDate = isStay ? new Date(body.leaseEndDate) : null;
    if (status === "RENTED") {
      if (!(amount > 0) || !Number.isFinite(amount) || !body.leaseStartDate || isNaN(leaseStartDate.getTime())) {
        return NextResponse.json({ error: "Montant et date requis" }, { status: 400 });
      }
      if (leaseEndDate) {
        const nights = (leaseEndDate.getTime() - leaseStartDate.getTime()) / DAY;
        if (!(nights >= 1) || nights > 365) {
          return NextResponse.json({ error: "Le départ doit suivre l’arrivée, un an au plus." }, { status: 400 });
        }
      }
    }

    const { prisma } = await import("@/lib/prisma");
    const before = await prisma.lead.findUnique({ where: { id: params.id }, include: { agency: { select: { commissionRate: true } } } });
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
                data: isStay
                  ? {
                      leadId: params.id, monthlyRent: 0, stayTotal: amount, leaseStartDate, leaseEndDate,
                      // Sans commission convenue ce jour-là, rien ne sera facturé plus tard.
                      active: before.agency.commissionRate > 0,
                    }
                  : { leadId: params.id, monthlyRent: amount, leaseStartDate },
              }),
              // Les nuits du séjour deviennent indisponibles sur l'annonce.
              ...(leaseEndDate && before.propertyId
                ? [prisma.availability.createMany({ data: stayNights(before.propertyId, leaseStartDate, leaseEndDate), skipDuplicates: true })]
                : []),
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
