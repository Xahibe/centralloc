import { PageHeader } from "@/components/admin/PageHeader";
import { LeadManager } from "./LeadManager";

export const dynamic = "force-dynamic";

export default async function LeadsPage() {
  try {
    const { prisma } = await import("@/lib/prisma");
    const leads = await prisma.lead.findMany({
      where: { property: { isNot: null } },
      include: {
        property: { select: { title: true, pricePerMonth: true, pricePerNight: true } },
        agency: { select: { name: true } },
        location: true,
      },
      orderBy: { createdAt: "desc" },
    });
    return (
      <div>
        <PageHeader title="Demandes" />
        <LeadManager initialLeads={leads} />
      </div>
    );
  } catch (error) {
    console.error(error);
    return (
      <div>
        <PageHeader title="Demandes" />
        <p className="text-red-500">Impossible de charger les demandes.</p>
      </div>
    );
  }
}