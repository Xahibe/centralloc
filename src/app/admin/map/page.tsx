import { PageHeader } from "@/components/admin/PageHeader";
import dynamicImport from "next/dynamic";

// Leaflet a besoin du navigateur : pas de rendu côté serveur.
const MapAdmin = dynamicImport(() => import("./MapAdmin").then((m) => m.MapAdmin), { ssr: false });

export const dynamic = "force-dynamic";

export default async function MapPage() {
  try {
    const { prisma } = await import("@/lib/prisma");
    const allProperties = await prisma.property.findMany({
      where: { latitude: { not: null }, longitude: { not: null } },
      select: {
        id: true,
        title: true,
        latitude: true,
        longitude: true,
        pricePerMonth: true,
        sanitaryScore: true,
        published: true,
        agency: { select: { name: true } },
      },
    });
    const properties = allProperties.filter(
      (p): p is typeof p & { latitude: number; longitude: number } =>
        p.latitude !== null && p.longitude !== null
    );
    return (
      <div>
        <PageHeader title="Carte des biens" />
        <div className="h-[70vh] rounded-3xl overflow-hidden border border-gray-200">
          <MapAdmin properties={properties} />
        </div>
      </div>
    );
  } catch (error) {
    console.error(error);
    return (
      <div>
        <PageHeader title="Carte des biens" />
        <p className="text-red-500">Impossible de charger la carte.</p>
      </div>
    );
  }
}