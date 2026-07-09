import { LeadManager } from "./LeadManager";

export const dynamic = "force-dynamic";

export default async function LeadsPage() {
  try {
    const { prisma } = await import("@/lib/prisma");
    const leads = await prisma.lead.findMany({
      where: { property: { isNot: null } },
      include: {
        property: { select: { title: true } },
        agency: { select: { name: true } },
        location: true,
      },
      orderBy: { createdAt: "desc" },
    });
    return (
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Leads</h1>
        <LeadManager initialLeads={leads} />
      </div>
    );
  } catch (error) {
    console.error(error);
    return (
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Leads</h1>
        <p className="text-red-500">Impossible de charger les leads.</p>
      </div>
    );
  }
}