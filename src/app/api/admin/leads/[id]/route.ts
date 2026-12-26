import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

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
