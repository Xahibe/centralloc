import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });

  const agencies = await prisma.agency.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json(agencies);
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });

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
  return NextResponse.json(agency, { status: 201 });
}

export async function PUT(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });

  const data = await req.json();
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
  return NextResponse.json(agency);
}

export async function DELETE(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });

  const { id } = await req.json();
  await prisma.agency.delete({ where: { id } });
  return NextResponse.json({ success: true });
}