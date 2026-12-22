import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { prisma } = await import("@/lib/prisma");
    const { getServerSession } = await import("next-auth");
    const { authOptions } = await import("@/lib/auth");
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    const agencies = await prisma.agency.findMany({ orderBy: { createdAt: "desc" } });
    return NextResponse.json(agencies);
  } catch (error) {
    console.error(error);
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
  try {
    const data = await req.json();
    const agency = await prisma.agency.create({
      data: {
        name: data.name,
        contactEmail: data.contactEmail,
        leadEmail: data.leadEmail,
        phone: data.phone,
        logoUrl: data.logoUrl,
        commissionRate: data.commissionRate || 10,
        active: data.active ?? true,
        verified: data.verified ?? false,
      },
    });
    await logAdminAction(session, req, {
      action: "agency.create",
      entity: "Agency",
      entityId: agency.id,
      after: agency as never,
    });
    return NextResponse.json(agency, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Erreur création" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const { prisma } = await import("@/lib/prisma");
  const { getServerSession } = await import("next-auth");
  const { authOptions } = await import("@/lib/auth");
  const { logAdminAction } = await import("@/lib/auditLog");
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  try {
    const data = await req.json();
    const before = await prisma.agency.findUnique({ where: { id: data.id } });
    const agency = await prisma.agency.update({
      where: { id: data.id },
      data: {
        name: data.name,
        contactEmail: data.contactEmail,
        leadEmail: data.leadEmail,
        phone: data.phone,
        logoUrl: data.logoUrl,
        commissionRate: data.commissionRate,
        active: data.active,
        verified: data.verified,
      },
    });
    await logAdminAction(session, req, {
      action: "agency.update",
      entity: "Agency",
      entityId: agency.id,
      before: before as never,
      after: agency as never,
    });
    return NextResponse.json(agency);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Erreur modification" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const { prisma } = await import("@/lib/prisma");
  const { getServerSession } = await import("next-auth");
  const { authOptions } = await import("@/lib/auth");
  const { logAdminAction } = await import("@/lib/auditLog");
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  try {
    const { id } = await req.json();
    const before = await prisma.agency.findUnique({ where: { id } });
    await prisma.agency.delete({ where: { id } });
    await logAdminAction(session, req, {
      action: "agency.delete",
      entity: "Agency",
      entityId: id,
      before: before as never,
    });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Erreur suppression" }, { status: 500 });
  }
}
