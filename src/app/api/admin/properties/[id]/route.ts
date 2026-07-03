import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { cloudinary } from "@/lib/cloudinary";

// GET : récupérer un bien pour l'admin (optionnel)
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });

  try {
    const property = await prisma.property.findUnique({
      where: { id: params.id },
      include: {
        photos: { orderBy: { order: "asc" } },
        agency: true,
        availability: true,
      },
    });
    if (!property) return NextResponse.json({ error: "Bien introuvable" }, { status: 404 });
    return NextResponse.json(property);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Erreur interne" }, { status: 500 });
  }
}

// PUT : modifier un bien
export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });

  try {
    const formData = await req.formData();

    // Mise à jour de la propriété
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
        pricePerMonth: parseFloat(formData.get("pricePerMonth") as string),
        sanitaryScore: parseInt(formData.get("sanitaryScore") as string) || 3,
        sanitaryComment: formData.get("sanitaryComment") as string | null,
        sanitaryControlDate: formData.get("sanitaryControlDate") ? new Date(formData.get("sanitaryControlDate") as string) : null,
        published: formData.get("published") === "true",
        latitude: formData.get("latitude") ? parseFloat(formData.get("latitude") as string) : null,
        longitude: formData.get("longitude") ? parseFloat(formData.get("longitude") as string) : null,
        agencyId: formData.get("agencyId") as string,
      },
    });

    // Gérer les nouvelles photos (si fournies)
    const photos = formData.getAll("photos") as File[];
    if (photos.length > 0 && photos[0].size > 0) {
      // Supprimer les anciennes photos du bien (optionnel, vous pouvez commenter si vous préférez les cumuler)
      await prisma.photo.deleteMany({ where: { propertyId: property.id } });

      let order = 0;
      for (const photo of photos) {
        if (photo && photo.size > 0) {
          const buffer = Buffer.from(await photo.arrayBuffer());
          const base64 = `data:${photo.type};base64,${buffer.toString("base64")}`;
          try {
            const result = await cloudinary.uploader.upload(base64, { folder: "centraloc" });
            await prisma.photo.create({
              data: { propertyId: property.id, url: result.secure_url, order },
            });
            order++;
          } catch (uploadError) {
            console.error("Erreur upload Cloudinary :", uploadError);
          }
        }
      }
    }

    // Mettre à jour les disponibilités (on les efface et on les recrée)
    const unavailableDates = formData.getAll("unavailableDates") as string[];
    if (unavailableDates.length > 0) {
      await prisma.availability.deleteMany({ where: { propertyId: property.id } });
      for (const dateStr of unavailableDates) {
        if (dateStr) {
          await prisma.availability.create({
            data: {
              propertyId: property.id,
              date: new Date(dateStr),
              status: "UNAVAILABLE",
            },
          });
        }
      }
    }

    return NextResponse.json({ success: true, property });
  } catch (error: any) {
    console.error(error);
    return NextResponse.json({ error: error.message || "Erreur interne" }, { status: 500 });
  }
}

// DELETE : supprimer un bien et toutes ses dépendances
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });

  try {
    const propertyId = params.id;

    // Vérifier que le bien existe
    const property = await prisma.property.findUnique({
      where: { id: propertyId },
    });
    if (!property) {
      return NextResponse.json({ error: "Bien introuvable" }, { status: 404 });
    }

    // Supprimer les créneaux de visite
    await prisma.visitSlot.deleteMany({ where: { propertyId } });

    // Supprimer les avis
    await prisma.review.deleteMany({ where: { propertyId } });

    // Supprimer les disponibilités
    await prisma.availability.deleteMany({ where: { propertyId } });

    // Supprimer les photos
    await prisma.photo.deleteMany({ where: { propertyId } });

    // Mettre à jour les leads liés (on les détache pour ne pas perdre l'historique)
    // If propertyId is non-nullable in the schema, prisma.lead.updateMany won't accept null.
    // Use a raw query to set the FK to NULL in the database directly.
    await prisma.$executeRaw`
      UPDATE "Lead" SET "propertyId" = NULL WHERE "propertyId" = ${propertyId}
    `;

    // Supprimer le bien lui-même
    await prisma.property.delete({ where: { id: propertyId } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Erreur suppression du bien :", error);
    return NextResponse.json(
      { error: "Erreur lors de la suppression" },
      { status: 500 }
    );
  }
}