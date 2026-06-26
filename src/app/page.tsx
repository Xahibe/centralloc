import { prisma } from "@/lib/prisma";
import { PropertyCard } from "@/components/PropertyCard";
import { SearchBar } from "@/components/SearchBar";
import { PropertyCardSkeleton } from "@/components/LoadingSkeleton";

export const dynamic = "force-dynamic";

async function getProperties() {
  try {
    const [featured, popular] = await Promise.all([
      prisma.property.findMany({
        where: { published: true, agency: { active: true } },
        include: {
          photos: { orderBy: { order: "asc" }, take: 1 },
          agency: { select: { name: true } },
        },
        orderBy: { createdAt: "desc" },
        take: 6,
      }),
      prisma.property.findMany({
        where: { published: true, agency: { active: true } },
        include: {
          photos: { orderBy: { order: "asc" }, take: 1 },
          agency: { select: { name: true } },
        },
        orderBy: { views: "desc" },
        take: 6,
      }),
    ]);
    return { featured, popular, isLoading: false };
  } catch (error) {
    console.error("Erreur lors du chargement des propriétés :", error);
    return { featured: [], popular: [], isLoading: true };
  }
}

export default async function HomePage() {
  const { featured: featuredProperties, popular: popularProperties, isLoading } = await getProperties();

  return (
    <main className="min-h-screen">
      <section className="bg-gray-50 py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            Trouvez votre chez-vous, en un clic
          </h1>
          <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto">
            CentralLoc référence pour vous les meilleurs biens immobiliers
            proposés par les agences de confiance.
          </p>
          <div className="max-w-2xl mx-auto">
            <SearchBar />
          </div>
        </div>
      </section>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto px-4 py-12">
          {[...Array(6)].map((_, i) => <PropertyCardSkeleton key={i} />)}
        </div>
      ) : (
        <>
          {featuredProperties.length > 0 && (
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
              <h2 className="text-2xl font-semibold text-gray-900 mb-8">Biens en vedette</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {featuredProperties.map((property: any) => (
                  <PropertyCard key={property.id} property={property} />
                ))}
              </div>
            </section>
          )}
          {popularProperties.length > 0 && (
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 bg-gray-50">
              <h2 className="text-2xl font-semibold text-gray-900 mb-8">Biens les plus consultés</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {popularProperties.map((property: any) => (
                  <PropertyCard key={property.id} property={property} />
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </main>
  );
}