import { prisma } from "@/lib/prisma";
import { LeadManager } from "./LeadManager";

export const dynamic = "force-dynamic";

export default async function LeadsPage() {
  const leads = await prisma.lead.findMany({
    where: {
      property: { isNot: null }, // ne garde que les leads avec un bien existant
    },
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
}