import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { reviewSchema } from "@/lib/validations";
import { tooManyFromIp } from "@/lib/leadGuard";

export const dynamic = "force-dynamic";

/** Dépôt d'un avis : réservé au client d'une location conclue, une seule fois. */
export async function POST(request: NextRequest) {
  const validation = reviewSchema.safeParse(await request.json().catch(() => null));
  if (!validation.success) return NextResponse.json({ error: validation.error.issues[0]?.message || "Données invalides" }, { status: 400 });
  const { leadId, rating, comment } = validation.data;
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (tooManyFromIp(`avis:${ip}`, 10)) return NextResponse.json({ error: "Trop d’essais. Réessayez plus tard." }, { status: 429 });
  try {
    const lead = await prisma.lead.findUnique({ where: { id: leadId }, include: { review: { select: { id: true } } } });
    if (!lead || lead.status !== "RENTED" || !lead.propertyId) return NextResponse.json({ error: "Ce lien ne permet pas de déposer un avis." }, { status: 400 });
    if (lead.review) return NextResponse.json({ error: "Votre avis est déjà enregistré." }, { status: 409 });
    await prisma.review.create({ data: { propertyId: lead.propertyId, leadId, rating, comment: comment || null } });
    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error) {
    console.error("Erreur POST /api/reviews :", error);
    return NextResponse.json({ error: "Erreur interne" }, { status: 500 });
  }
}
