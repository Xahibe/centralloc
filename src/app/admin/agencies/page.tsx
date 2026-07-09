import { AgencyManager } from "./AgencyManager";

export const dynamic = "force-dynamic";

export default async function AgenciesPage() {
  try {
    const { prisma } = await import("@/lib/prisma");
    const agencies = await prisma.agency.findMany({ orderBy: { createdAt: "desc" } });
    return (
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Agences</h1>
        <AgencyManager initialAgencies={agencies} />
      </div>
    );
  } catch (error) {
    console.error("Erreur chargement agences :", error);
    return (
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Agences</h1>
        <p className="text-red-500">Impossible de charger les agences.</p>
      </div>
    );
  }
}