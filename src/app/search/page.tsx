import { PropertyCard } from "@/components/PropertyCard";
import { SearchFilters } from "@/components/SearchFilters";
import { PropertyCardSkeleton } from "@/components/LoadingSkeleton";
import { SortSelect } from "@/components/SortSelect";
import { FilterChips } from "@/components/FilterChips";
import { ResultsMap } from "@/components/ResultsMap";
import { formatPrice } from "@/lib/utils";
import { StateMessage } from "@/components/StateMessage";
import { SearchX, WifiOff } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Explorer les biens" };

export const dynamic = "force-dynamic";

interface SearchParams {
  q?: string; location?: string; type?: string;
  minPrice?: string; maxPrice?: string; sanitaryScore?: string; page?: string; sort?: string; view?: string;
}

async function SearchResults({ searchParams }: { searchParams: SearchParams }) {
  const page = Math.max(1, parseInt(searchParams.page || "1") || 1);
  const orderBy: any =
    searchParams.sort === "price_asc" ? { pricePerMonth: "asc" }
    : searchParams.sort === "price_desc" ? { pricePerMonth: "desc" }
    : searchParams.sort === "score" ? { sanitaryScore: "desc" }
    : { createdAt: "desc" };
  const mapView = searchParams.view === "map";
  const limit = mapView ? 60 : 9;
  const where: any = { published: true, agency: { active: true } };

  if (searchParams.q) {
    const q = searchParams.q.trim();
    where.OR = [{ title: { contains: q, mode: "insensitive" } }, { description: { contains: q, mode: "insensitive" } }, { location: { contains: q, mode: "insensitive" } }];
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
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.property.count({ where }),
    ]);
    const totalPages = Math.ceil(total / limit);
    const points = properties
      .filter((p: any) => p.latitude != null && p.longitude != null)
      .map((p: any) => ({ id: p.id, title: p.title, latitude: p.latitude, longitude: p.longitude, price: formatPrice(p.pricePerMonth) }));
    const viewHref = (view?: string) => {
      const params = new URLSearchParams(searchParams as any);
      params.delete("page");
      if (view) params.set("view", view);
      else params.delete("view");
      return `/search?${params.toString()}`;
    };
    const tab = (on: boolean) => `rounded-full px-4 py-2 text-sm font-semibold ${on ? "bg-ink text-white" : "text-ink"}`;
    return (
      <>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted" aria-live="polite">
            <strong className="text-ink">{total}</strong> bien{total > 1 ? "s" : ""} trouvé{total > 1 ? "s" : ""}
            {searchParams.q && ` pour « ${searchParams.q} »`}
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex rounded-full border border-gray-300 bg-white p-1">
              <Link href={viewHref()} className={tab(!mapView)} aria-current={!mapView ? "true" : undefined}>Liste</Link>
              <Link href={viewHref("map")} className={tab(mapView)} aria-current={mapView ? "true" : undefined}>Carte</Link>
            </div>
            <SortSelect />
          </div>
        </div>
        {properties.length > 0 ? (
          <>
            {mapView && (
              <p className="mb-3 text-sm text-muted">
                {points.length === 0 ? "Aucun de ces biens n’est encore placé sur la carte." : `${points.length} bien${points.length > 1 ? "s" : ""} sur la carte${total > limit ? ` (les ${limit} premiers résultats)` : ""}.`}
              </p>
            )}
            <div className={mapView ? "grid gap-4 xl:grid-cols-2" : ""}>
              {mapView && points.length > 0 && <div className="xl:sticky xl:top-24 xl:order-2 xl:self-start"><ResultsMap points={points} /></div>}
              <div className={`grid grid-cols-1 gap-4 sm:gap-6 sm:grid-cols-2 ${mapView ? "xl:grid-cols-1" : "xl:grid-cols-3"}`}>
                {properties.map((property: any) => (
                  <PropertyCard key={property.id} property={property} />
                ))}
              </div>
            </div>
            {totalPages > 1 && !mapView && (
              <nav aria-label="Pages" className="flex justify-center gap-2 mt-8 flex-wrap">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <Link key={p} href={`/search?${new URLSearchParams({ ...(searchParams as any), page: String(p) }).toString()}`}
                    aria-current={p === page ? "page" : undefined}
                    className={`flex h-10 min-w-10 items-center justify-center rounded-full px-3 text-sm font-medium ${p === page ? "bg-brand text-white" : "bg-white text-gray-700 border border-gray-200 hover:bg-gray-50"}`}>{p}</Link>
                ))}
              </nav>
            )}
          </>
        ) : (
          <StateMessage icon={SearchX} title="Aucun bien ne correspond" text="Élargissez le budget, changez de localité ou retirez un filtre.">
            <Link href="/search" className="rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark">Voir tous les biens</Link>
          </StateMessage>
        )}
      </>
    );
  } catch (error) {
    console.error(error);
    return (
      <StateMessage icon={WifiOff} title="Les annonces ne se chargent pas" text="Le problème vient de notre côté. Réessayez dans quelques instants.">
        <a href={`/search?${new URLSearchParams(searchParams as any).toString()}`} className="rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark">Réessayer</a>
      </StateMessage>
    );
  }
}

export default function SearchPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <main className="min-h-screen bg-gray-50/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-ink mb-4">Explorer les biens</h1>
        <FilterChips params={searchParams as any} />
        <div className="flex flex-col lg:flex-row gap-6 lg:gap-8">
          <aside className="w-full lg:w-72 flex-shrink-0"><div className="lg:sticky lg:top-24"><Suspense><SearchFilters /></Suspense></div></aside>
          <div className="flex-1 min-w-0">
            <Suspense key={JSON.stringify(searchParams)} fallback={<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">{[...Array(6)].map((_, i) => <PropertyCardSkeleton key={i} />)}</div>}>
              <SearchResults searchParams={searchParams} />
            </Suspense>
          </div>
        </div>
      </div>
    </main>
  );
}