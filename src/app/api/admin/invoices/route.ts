import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { prisma } = await import("@/lib/prisma");
    const { getServerSession } = await import("next-auth");
    const { authOptions } = await import("@/lib/auth");
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    const invoices = await prisma.invoice.findMany({
      include: { agency: { select: { name: true } }, lines: { include: { location: { include: { lead: { select: { leadCode: true } } } } } } },
      orderBy: { month: "desc" },
    });
    return NextResponse.json(invoices);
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

  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const activeLocations = await prisma.location.findMany({
    where: {
      active: true, stayTotal: null, leaseStartDate: { lte: monthStart }, OR: [{ leaseEndDate: null }, { leaseEndDate: { gte: monthStart } }],
      // Un second appui dans le mois ne facture pas deux fois la même location.
      invoices: { none: { invoice: { month: monthStart } } },
    },
    include: { lead: { include: { agency: true } } },
  });
  // Séjours terminés et pas encore facturés.
  const stays = await prisma.location.findMany({
    where: { active: true, stayTotal: { not: null }, leaseEndDate: { lte: now }, invoices: { none: {} } },
    include: { lead: { include: { agency: true } } },
  });

  const agencyMap = new Map<string, { lines: any[]; total: number }>();
  for (const loc of activeLocations) {
    const monthsDiff = monthStart.getMonth() - new Date(loc.leaseStartDate).getMonth() + 12 * (monthStart.getFullYear() - new Date(loc.leaseStartDate).getFullYear());
    if (monthsDiff < 0 || monthsDiff >= loc.commissionMonths) continue;
    addLine(loc, loc.monthlyRent);
  }
  for (const stay of stays) addLine(stay, stay.stayTotal!);

  function addLine(loc: (typeof activeLocations)[number], base: number) {
    const agency = loc.lead.agency;
    const commission = Math.round((base * agency.commissionRate) / 100);
    if (commission <= 0) return;
    if (!agencyMap.has(agency.id)) agencyMap.set(agency.id, { lines: [], total: 0 });
    const entry = agencyMap.get(agency.id)!;
    entry.lines.push({ locationId: loc.id, amount: commission });
    entry.total += commission;
  }

  const createdInvoices = [];
  for (const [agencyId, { lines, total }] of agencyMap.entries()) {
    const invoice = await prisma.invoice.create({
      data: { agencyId, month: monthStart, totalAmount: total, status: "UNPAID", lines: { create: lines } },
    });
    createdInvoices.push(invoice);
  }
  await logAdminAction(session, req, {
    action: "invoice.generateMonthly",
    entity: "Invoice",
    after: { count: createdInvoices.length, ids: createdInvoices.map((i) => i.id) },
  });

  return NextResponse.json({ count: createdInvoices.length, invoices: createdInvoices });
}