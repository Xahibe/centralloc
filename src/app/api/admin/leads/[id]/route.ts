import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { prisma } = await import("@/lib/prisma");
  const { getServerSession } = await import("next-auth");
  const { authOptions } = await import("@/lib/auth");
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  try {
    const data = await req.json();
    if (data.status === "RENTED") {
      const lead = await prisma.lead.update({ where: { id: params.id }, data: { status: "RENTED" } });
      await prisma.location.create({
        data: { leadId: lead.id, monthlyRent: data.monthlyRent, leaseStartDate: new Date(data.leaseStartDate), commissionMonths: 12, active: true },
      });
      return NextResponse.json(lead);
    } else {
      const lead = await prisma.lead.update({ where: { id: params.id }, data: { status: data.status } });
      return NextResponse.json(lead);
    }
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Erreur" }, { status: 500 });
  }
}
