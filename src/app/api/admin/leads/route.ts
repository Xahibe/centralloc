import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  const leads = await prisma.lead.findMany({
    where: { property: { isNot: null } },
    include: {
      property: { select: { title: true } },
      agency: { select: { name: true } },
      location: true,
    },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(leads);
}