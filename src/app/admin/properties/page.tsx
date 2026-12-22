import { PageHeader } from "@/components/admin/PageHeader";
import { PropertyListManager } from "./PropertyListManager";

export const dynamic = "force-dynamic";

export default async function PropertiesPage() {
  try {
    const { prisma } = await import("@/lib/prisma");
    const properties = await prisma.property.findMany({
      include: {
        agency: { select: { name: true } },
        photos: { orderBy: { order: "asc" }, take: 1 },
      },
      orderBy: { createdAt: "desc" },
    });
    return (
      <div>
        <PageHeader title="Biens" />
        <PropertyListManager initialProperties={properties} />
      </div>
    );
  } catch (error) {
    console.error(error);
    return (
      <div>
        <PageHeader title="Biens" />
        <p className="text-red-500">Impossible de charger les biens.</p>
      </div>
    );
  }
}