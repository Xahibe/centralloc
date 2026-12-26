import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function PUT(req: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const { prisma } = await import("@/lib/prisma");
  const { getServerSession } = await import("next-auth");
  const { authOptions } = await import("@/lib/auth");
  const { logAdminAction } = await import("@/lib/auditLog");
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  try {
    const formData = await req.formData();
    const before = await prisma.property.findUnique({ where: { id: params.id } });
    const property = await prisma.property.update({
      where: { id: params.id },
      data: {
        title: formData.get("title") as string,
        description: formData.get("description") as string,
        type: formData.get("type") as any,
        location: formData.get("location") as string,
        address: formData.get("address") as string | null,
        area: formData.get("area") ? parseInt(formData.get("area") as string) : null,
        bedrooms: formData.get("bedrooms") ? parseInt(formData.get("bedrooms") as string) : null,
        bathrooms: formData.get("bathrooms") ? parseInt(formData.get("bathrooms") as string) : null,
        amenities: formData.getAll("amenities") as string[],
        pricePerNight: formData.get("pricePerNight") ? parseFloat(formData.get("pricePerNight") as string) : null,
        pricePerMonth: parseFloat(formData.get("pricePerMonth") as string) || null,
        depositMonths: formData.get("depositMonths") ? parseInt(formData.get("depositMonths") as string) : null,
        advanceMonths: formData.get("advanceMonths") ? parseInt(formData.get("advanceMonths") as string) : null,
        agencyFee: formData.get("agencyFee") ? parseFloat(formData.get("agencyFee") as string) : null,
        sanitaryScore: parseInt(formData.get("sanitaryScore") as string) || 3,
        sanitaryComment: formData.get("sanitaryComment") as string | null,
        sanitaryControlDate: formData.get("sanitaryControlDate") ? new Date(formData.get("sanitaryControlDate") as string) : null,
        published: formData.get("published") === "true",
        latitude: formData.get("latitude") ? parseFloat(formData.get("latitude") as string) : null,
        longitude: formData.get("longitude") ? parseFloat(formData.get("longitude") as string) : null,
        agencyId: formData.get("agencyId") as string,
      },
    });

    // Les photos s'ajoutent aux existantes ; seules celles retirées à l'écran sont effacées.
    const { addPhotos } = await import("@/lib/propertyPhotos");
    const removed = formData.getAll("removedPhotoIds") as string[];
    if (removed.length) await prisma.photo.deleteMany({ where: { id: { in: removed }, propertyId: property.id } });
    const failedPhotos = await addPhotos(property.id, formData.getAll("photos") as File[]);

    const startOfDay = new Date(new Date().toISOString().slice(0, 10));
    const dates = [...new Set(formData.getAll("unavailableDates") as string[])].map((d) => new Date(d)).filter((d) => d >= startOfDay);
    await prisma.$transaction([
      prisma.availability.deleteMany({ where: { propertyId: property.id, status: "UNAVAILABLE", date: { gte: startOfDay } } }),
      prisma.availability.createMany({ data: dates.map((date) => ({ propertyId: property.id, date, status: "UNAVAILABLE" as const })), skipDuplicates: true }),
    ]);

    await logAdminAction(session, req, {
      action: "property.update",
      entity: "Property",
      entityId: property.id,
      before: before as never,
      after: property as never,
    });

    return NextResponse.json({ success: true, property, failedPhotos });
  } catch (error: any) {
    console.error(error);
    return NextResponse.json({ error: error.message || "Erreur interne" }, { status: 500 });
  }
}

/** Afficher ou masquer un bien sur le site, sans toucher au reste de la fiche. */
export async function PATCH(req: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const { prisma } = await import("@/lib/prisma");
  const { getServerSession } = await import("next-auth");
  const { authOptions } = await import("@/lib/auth");
  const { logAdminAction } = await import("@/lib/auditLog");
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  const { published } = await req.json().catch(() => ({}));
  if (typeof published !== "boolean") return NextResponse.json({ error: "Données invalides" }, { status: 400 });
  try {
    const before = await prisma.property.findUnique({ where: { id: params.id }, select: { published: true } });
    if (!before) return NextResponse.json({ error: "Bien introuvable" }, { status: 404 });
    await prisma.property.update({ where: { id: params.id }, data: { published } });
    await logAdminAction(session, req, {
      action: published ? "property.publish" : "property.unpublish",
      entity: "Property",
      entityId: params.id,
      before,
      after: { published },
    });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Erreur interne" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const { prisma } = await import("@/lib/prisma");
  const { getServerSession } = await import("next-auth");
  const { authOptions } = await import("@/lib/auth");
  const { logAdminAction } = await import("@/lib/auditLog");
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  try {
    const propertyId = params.id;
    const before = await prisma.property.findUnique({ where: { id: propertyId } });
    await prisma.visitSlot.deleteMany({ where: { propertyId } });
    await prisma.review.deleteMany({ where: { propertyId } });
    await prisma.availability.deleteMany({ where: { propertyId } });
    await prisma.photo.deleteMany({ where: { propertyId } });
    await prisma.lead.updateMany({ where: { propertyId }, data: { propertyId: null } });
    await prisma.property.delete({ where: { id: propertyId } });
    await logAdminAction(session, req, {
      action: "property.delete",
      entity: "Property",
      entityId: propertyId,
      before: before as never,
    });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Erreur lors de la suppression" }, { status: 500 });
  }
}