import { PropertyCard } from "@/components/PropertyCard";
import { SearchFilters } from "@/components/SearchFilters";
import { PropertyCardSkeleton } from "@/components/LoadingSkeleton";
import { Suspense } from "react";

export const dynamic = "force-dynamic";

interface SearchParams {
  q?: string; location?: string; type?: string;
  minPrice?: string; maxPrice?: string; sanitaryScore?: string; page?: string;
}

async function SearchResults({ searchParams }: { searchParams: SearchParams }) {
  const page = parseInt(searchParams.page || "1");
  const limit = 9;
  const where: any = { published: true, agency: { active: true } };

  if (searchParams.q) {
    const q = searchParams.q.trim();
    where.OR = [{ title: { contains: q, mode: "insensitive" } }, { description: { contains: q, mode: "insensitive" } }];
  }
  if (searchParams.location) where.location = { contains: searchParams.location, mode: "insensitive" };
  if (searchParams.type) where.type = searchParams.type;
  if (searchParams.minPrice || searchParams.maxPrice) {
    where.pricePerMonth = {};
    if (searchParams.minPrice) where.pricePerMonth.gte = parseFloat(searchParams.minPrice);
    if (searchParams.maxPrice) where.pricePerMonth.lte = parseFloat(searchParams.maxPrice);
  }
  if (searchParams.sanitaryScore) {
    const score = parseInt(searchParams.sanitaryScore);
    if (!isNaN(score)) where.sanitaryScore = { gte: score };
  }

  try {
    const { prisma } = await import("@/lib/prisma");
    const [properties, total] = await Promise.all([
      prisma.property.findMany({
        where,
        include: { photos: { orderBy: { order: "asc" }, take: 1 }, agency: { select: { name: true } } },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.property.count({ where }),
    ]);
    const totalPages = Math.ceil(total / limit);
    return (
      <>
        <p className="text-sm sm:text-base text-gray-600 mb-4 sm:mb-6">
          {total} bien{total !== 1 ? "s" : ""} trouvé{total !== 1 ? "s" : ""}
          {searchParams.q && ` pour "${searchParams.q}"`}
        </p>
        {properties.length > 0 ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {properties.map((property: any) => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </div>
            {totalPages > 1 && (
              <div className="flex justify-center gap-2 mt-8 flex-wrap">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <a key={p} href={`/search?${new URLSearchParams({ ...searchParams as any, page: p.toString() }).toString()}`}
                    className={`px-3 py-1.5 sm:px-4 sm:py-2 rounded-full text-xs sm:text-sm font-medium ${p === page ? "bg-airbnb text-white" : "bg-white text-gray-700 border border-gray-200 hover:bg-gray-50"}`}>{p}</a>
                ))}
              </div>
            )}
          </>
        ) : (
          <p className="text-gray-500 text-center py-12">Aucun bien ne correspond à vos critères.</p>
        )}
      </>
    );
  } catch (error) {
    return <p className="text-red-500 text-center py-12">Erreur de chargement.</p>;
  }
}

export default function SearchPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <main className="min-h-screen bg-gray-50/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <h1 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-4 sm:mb-6">Explorer les biens</h1>
        <div className="flex flex-col lg:flex-row gap-6 lg:gap-8">
          <aside className="w-full lg:w-64 flex-shrink-0"><SearchFilters /></aside>
          <div className="flex-1">
            <Suspense fallback={<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">{[...Array(6)].map((_, i) => <PropertyCardSkeleton key={i} />)}</div>}>
              <SearchResults searchParams={searchParams} />
            </Suspense>
          </div>
        </div>
      </div>
    </main>
  );
}