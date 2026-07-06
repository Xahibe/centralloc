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
    console.error(error);
    return NextResponse.json({ error: "Erreur récupération" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const { prisma } = await import("@/lib/prisma");
  const { getServerSession } = await import("next-auth");
  const { authOptions } = await import("@/lib/auth");
  const { cloudinary } = await import("@/lib/cloudinary");
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  const formData = await req.formData();

  const title = (formData.get('title') as string) || null;
  const agencyId = (formData.get('agencyId') as string) || null;
  const description = (formData.get('description') as string) || null;
  const type = (formData.get('type') as string) || null;
  const location = (formData.get('location') as string) || null;
  const pricePerMonthRaw = formData.get('pricePerMonth');
  const pricePerMonth = pricePerMonthRaw ? Number(pricePerMonthRaw) : null;
  const amenitiesRaw = (formData.get('amenities') as string) || null;
  const amenities = amenitiesRaw ? amenitiesRaw.split(',').map((s) => s.trim()).filter(Boolean) : [];

  if (!title || !agencyId || !description || !type || !location || pricePerMonth == null || Number.isNaN(pricePerMonth)) {
    return NextResponse.json({ error: 'Champs requis manquants' }, { status: 400 });
  }

  try {
    const createData: any = {
      title,
      agencyId,
      description,
      type,
      location,
      pricePerMonth,
      amenities,
    };
    const property = await prisma.property.create({ data: createData });
    return NextResponse.json({ success: true, property }, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Erreur création' }, { status: 500 });
  }
}
