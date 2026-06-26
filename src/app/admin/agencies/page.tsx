import { prisma } from "@/lib/prisma";
import { AgencyManager } from "./AgencyManager";

export const dynamic = "force-dynamic";

export default async function AgenciesPage() {
  const agencies = await prisma.agency.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Agences</h1>
      <AgencyManager initialAgencies={agencies} />
    </div>
  );
}