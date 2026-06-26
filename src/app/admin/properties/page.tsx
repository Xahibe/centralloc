import { prisma } from "@/lib/prisma";
import { PropertyListManager } from "./PropertyListManager";

export const dynamic = "force-dynamic";

export default async function PropertiesPage() {
  const properties = await prisma.property.findMany({
    include: {
      agency: { select: { name: true } },
      photos: { orderBy: { order: "asc" }, take: 1 },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Biens</h1>
      <PropertyListManager initialProperties={properties} />
    </div>
  );
}