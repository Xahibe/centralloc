import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { prisma } = await import("@/lib/prisma");
    const { getServerSession } = await import("next-auth");
    const { authOptions } = await import("@/lib/auth");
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
  } catch (error) {
    console.error("Erreur GET leads :", error);
    return NextResponse.json({ error: "Erreur récupération" }, { status: 500 });
  }
}
