import { PageHeader } from "@/components/admin/PageHeader";
import { AgencyManager } from "./AgencyManager";

export const dynamic = "force-dynamic";

export default async function AgenciesPage() {
  try {
    const { prisma } = await import("@/lib/prisma");
    const agencies = await prisma.agency.findMany({ orderBy: { createdAt: "desc" } });
    return (
      <div>
        <PageHeader title="Agences" />
        <AgencyManager initialAgencies={agencies} />
      </div>
    );
  } catch (error) {
    return <div><PageHeader title="Agences" /><p className="text-red-500">Impossible de charger les agences.</p></div>;
  }
}