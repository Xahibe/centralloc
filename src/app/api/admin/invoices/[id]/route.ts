import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function PATCH(req: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const { prisma } = await import("@/lib/prisma");
  const { getServerSession } = await import("next-auth");
  const { authOptions } = await import("@/lib/auth");
  const { logAdminAction } = await import("@/lib/auditLog");
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  const { status } = await req.json();
  const before = await prisma.invoice.findUnique({ where: { id: params.id } });
  const invoice = await prisma.invoice.update({ where: { id: params.id }, data: { status } });
  await logAdminAction(session, req, {
    action: "invoice.updateStatus",
    entity: "Invoice",
    entityId: invoice.id,
    before: before as never,
    after: invoice as never,
  });
  return NextResponse.json(invoice);
}
