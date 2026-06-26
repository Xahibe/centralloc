import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  const data = await req.json();
  try {
    if (data.status === "RENTED") {
      // Créer Location
      const lead = await prisma.lead.update({
        where: { id: params.id },
        data: { status: "RENTED" },
      });
      await prisma.location.create({
        data: {
          leadId: lead.id,
          monthlyRent: data.monthlyRent,
          leaseStartDate: new Date(data.leaseStartDate),
          commissionMonths: 12,
          active: true,
        },
      });
      return NextResponse.json(lead);
    } else {
      const lead = await prisma.lead.update({
        where: { id: params.id },
        data: { status: data.status },
      });
      return NextResponse.json(lead);
    }
  } catch (error) {
    return NextResponse.json({ error: "Erreur" }, { status: 500 });
  }
}