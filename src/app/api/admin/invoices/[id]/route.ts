import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  const data = await req.json();
  try {
    const invoice = await prisma.invoice.update({
      where: { id: params.id },
      data: { status: data.status },
    });
    return NextResponse.json(invoice);
  } catch (error) {
    return NextResponse.json({ error: "Erreur" }, { status: 500 });
  }
}