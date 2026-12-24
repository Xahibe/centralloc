import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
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

    const photos = formData.getAll("photos") as File[];
    if (photos.length > 0 && photos[0].size > 0) {
      await prisma.photo.deleteMany({ where: { propertyId: property.id } });
      let order = 0;
      for (const photo of photos) {
        if (photo && photo.size > 0) {
          const buffer = Buffer.from(await photo.arrayBuffer());
          const base64 = `data:${photo.type};base64,${buffer.toString("base64")}`;
          try {
            const { cloudinary } = await import("@/lib/cloudinary");
            const result = await cloudinary.uploader.upload(base64, { folder: "centraloc" });
            await prisma.photo.create({ data: { propertyId: property.id, url: result.secure_url, order } });
            order++;
          } catch (uploadError) { console.error(uploadError); }
        }
      }
    }

    await logAdminAction(session, req, {
      action: "property.update",
      entity: "Property",
      entityId: property.id,
      before: before as never,
      after: property as never,
    });

    return NextResponse.json({ success: true, property });
  } catch (error: any) {
    console.error(error);
    return NextResponse.json({ error: error.message || "Erreur interne" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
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