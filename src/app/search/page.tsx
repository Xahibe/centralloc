import { PropertyCard } from "@/components/PropertyCard";
import { PropertyCardSkeleton } from "@/components/LoadingSkeleton";
import { SortSelect } from "@/components/SortSelect";
import { SearchPanel } from "@/components/SearchPanel";
import { ResultsMap } from "@/components/ResultsMap";
import { priceOf } from "@/lib/utils";
import { StateMessage } from "@/components/StateMessage";
import { SearchX, WifiOff } from "lucide-react";
import Link from "next/link";
import { PROPERTY_TYPES } from "@/lib/propertyLabels";
import { Suspense } from "react";
import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { priceWhere, scoreWhere } from "@/lib/priceFilter";

// Les filtres et le tri montrent les mêmes biens : une seule adresse de référence, sauf pour les pages suivantes.
export async function generateMetadata(props: { searchParams: Promise<SearchParams> }): Promise<Metadata> {
  const searchParams = await props.searchParams;
  const page = Math.max(1, parseInt(searchParams.page || "1") || 1);
  const filtered = Object.keys(searchParams).some((k) => k !== "page");
  return pageMeta({
    title: "Appartements, maisons, villas et chambres à louer",
    description: "Parcourez les logements à louer sur CentralLoc : filtrez par ville, type et budget, puis passez de la liste à la carte.",
    path: page > 1 && !filtered ? `/search?page=${page}` : "/search",
  });
}

export const dynamic = "force-dynamic";

interface SearchParams {
  q?: string; location?: string; type?: string;
  minPrice?: string; maxPrice?: string; sanitaryScore?: string; page?: string; sort?: string; view?: string;
}

async function SearchResults({ searchParams }: { searchParams: SearchParams }) {
  const page = Math.max(1, parseInt(searchParams.page || "1") || 1);
  const orderBy: any =
    searchParams.sort === "price_asc" ? [{ pricePerMonth: { sort: "asc", nulls: "last" } }, { pricePerNight: { sort: "asc", nulls: "last" } }]
    : searchParams.sort === "price_desc" ? [{ pricePerMonth: { sort: "desc", nulls: "last" } }, { pricePerNight: { sort: "desc", nulls: "last" } }]
    : { createdAt: "desc" };
  const mapView = searchParams.view === "map";
  const limit = mapView ? 60 : 9;
  const where: any = { published: true, agency: { active: true } };

  if (searchParams.q) {
    const q = searchParams.q.trim();
    where.OR = [{ title: { contains: q, mode: "insensitive" } }, { description: { contains: q, mode: "insensitive" } }, { location: { contains: q, mode: "insensitive" } }];
  }
  if (searchParams.location) where.location = { contains: searchParams.location, mode: "insensitive" };
  if (searchParams.type && searchParams.type in PROPERTY_TYPES) where.type = searchParams.type;
  Object.assign(where, priceWhere(searchParams.minPrice, searchParams.maxPrice), scoreWhere(searchParams.sanitaryScore));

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
      .map((p: any) => ({ id: p.id, title: p.title, latitude: p.latitude, longitude: p.longitude, price: priceOf(p).label }));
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
            <div className={mapView ? "grid gap-6 lg:grid-cols-2" : ""}>
              {mapView && points.length > 0 && <div className="lg:sticky lg:top-24 lg:order-2 lg:self-start"><ResultsMap points={points} /></div>}
              <div className={`grid grid-cols-1 gap-4 sm:gap-6 sm:grid-cols-2 ${mapView ? "lg:grid-cols-1 xl:grid-cols-2" : "lg:grid-cols-3"}`}>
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

/** Le filtre « note sanitaire » n'apparaît que si au moins un bien a été contrôlé. */
async function hasScores() {
  try {
    const { prisma } = await import("@/lib/prisma");
    return (await prisma.property.count({ where: { published: true, agency: { active: true }, sanitaryControlDate: { not: null } } })) > 0;
  } catch {
    return false;
  }
}

export default async function SearchPage(props: { searchParams: Promise<SearchParams> }) {
  const searchParams = await props.searchParams;
  return (
    <main className="min-h-[60vh]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="mb-6 flex flex-col gap-3 pt-2 lg:mb-8 lg:flex-row lg:items-end lg:justify-between">
          <h1 className="text-[clamp(2.75rem,12vw,6.5rem)] font-extrabold leading-[0.95] tracking-[-0.045em] text-ink">Explorer</h1>
          <p className="max-w-sm text-muted lg:pb-3">Appartements, maisons, villas et chambres d’hôtel à louer. Fixez votre budget, puis passez de la liste à la carte.</p>
        </div>
        <Suspense><SearchPanel withScore={await hasScores()} /></Suspense>
        <div className="mt-8">
          <Suspense key={JSON.stringify(searchParams)} fallback={<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">{[...Array(6)].map((_, i) => <PropertyCardSkeleton key={i} />)}</div>}>
            <SearchResults searchParams={searchParams} />
          </Suspense>
        </div>
      </div>
    </main>
  );
}