import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { prisma } = await import("@/lib/prisma");
    const { getServerSession } = await import("next-auth");
    const { authOptions } = await import("@/lib/auth");
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    const properties = await prisma.property.findMany({
      include: { photos: { orderBy: { order: "asc" }, take: 1 }, agency: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(properties);
  } catch (error) {
    return NextResponse.json([]);
  }
}

export async function POST(req: NextRequest) {
  const { prisma } = await import("@/lib/prisma");
  const { getServerSession } = await import("next-auth");
  const { authOptions } = await import("@/lib/auth");
  const { logAdminAction } = await import("@/lib/auditLog");
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });

  const formData = await req.formData();
  const title = formData.get("title") as string;
  const description = formData.get("description") as string;
  const type = formData.get("type") as string;
  const location = formData.get("location") as string;
  const address = formData.get("address") as string | null;
  const area = formData.get("area") ? parseInt(formData.get("area") as string) : null;
  const bedrooms = formData.get("bedrooms") ? parseInt(formData.get("bedrooms") as string) : null;
  const bathrooms = formData.get("bathrooms") ? parseInt(formData.get("bathrooms") as string) : null;
  const amenities = formData.getAll("amenities") as string[];
  const pricePerNight = formData.get("pricePerNight") ? parseFloat(formData.get("pricePerNight") as string) : null;
  const pricePerMonth = parseFloat(formData.get("pricePerMonth") as string) || null;
  const depositMonths = formData.get("depositMonths") ? parseInt(formData.get("depositMonths") as string) : null;
  const advanceMonths = formData.get("advanceMonths") ? parseInt(formData.get("advanceMonths") as string) : null;
  const agencyFee = formData.get("agencyFee") ? parseFloat(formData.get("agencyFee") as string) : null;
  const sanitaryScore = parseInt(formData.get("sanitaryScore") as string) || 3;
  const sanitaryComment = formData.get("sanitaryComment") as string | null;
  const sanitaryControlDate = formData.get("sanitaryControlDate") ? new Date(formData.get("sanitaryControlDate") as string) : null;
  const published = formData.get("published") === "true";
  const latitude = formData.get("latitude") ? parseFloat(formData.get("latitude") as string) : null;
  const longitude = formData.get("longitude") ? parseFloat(formData.get("longitude") as string) : null;
  const agencyId = formData.get("agencyId") as string;

  const property = await prisma.property.create({
    data: { title, description, type: type as any, location, address, area, bedrooms, bathrooms, amenities, pricePerNight, pricePerMonth, depositMonths, advanceMonths, agencyFee, sanitaryScore, sanitaryComment, sanitaryControlDate, published, latitude, longitude, agencyId },
  });

  const photos = formData.getAll("photos") as File[];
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

  const unavailableDates = formData.getAll("unavailableDates") as string[];
  for (const dateStr of unavailableDates) {
    if (dateStr) await prisma.availability.create({ data: { propertyId: property.id, date: new Date(dateStr), status: "UNAVAILABLE" } });
  }

  await logAdminAction(session, req, {
    action: "property.create",
    entity: "Property",
    entityId: property.id,
    after: property as never,
  });

  return NextResponse.json({ success: true, property }, { status: 201 });
}