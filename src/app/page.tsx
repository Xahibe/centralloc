import { SearchBar } from "@/components/SearchBar";
import { PlaceSearch } from "@/components/PlaceSearch";
import { PropertyCard } from "@/components/PropertyCard";
import Link from "next/link";
import { MapPin, ShieldCheck, Images } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let featuredProperties: any[] = [];
  let popularProperties: any[] = [];
  let areas: { location: string; _count: { _all: number } }[] = [];
  let hasError = false;

  try {
    const { prisma } = await import("@/lib/prisma");
    [featuredProperties, popularProperties, areas] = (await Promise.all([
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
      prisma.property.groupBy({
        by: ["location"],
        where: { published: true, agency: { active: true } },
        _count: { _all: true },
        orderBy: { _count: { location: "desc" } },
        take: 8,
      }),
    ])) as any;
  } catch (error) {
    console.error("Erreur chargement accueil :", error);
    hasError = true;
  }

  const isEmpty =
    featuredProperties.length === 0 && popularProperties.length === 0;

  const promises = [
    { icon: Images, title: "Des photos sur chaque fiche", text: "Voyez le bien avant de vous déplacer." },
    { icon: ShieldCheck, title: "Une note sanitaire", text: "Chaque fiche affiche une note sur 5 pour l'état sanitaire." },
    { icon: MapPin, title: "Autour de vous", text: "Repérez sur la carte les biens proches de vous." },
  ];

  return (
    <main className="min-h-screen">
      <section className="relative overflow-hidden bg-[#2A1208] text-white">
        {/* Plan de quartier stylisé, dessiné en CSS : aucune image à télécharger. */}
        <div aria-hidden className="absolute inset-0 opacity-20" style={{ backgroundImage: "linear-gradient(#fdba74 1px, transparent 1px), linear-gradient(90deg, #fdba74 1px, transparent 1px)", backgroundSize: "56px 56px", transform: "rotate(-8deg) scale(1.3)" }} />
        <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:py-20 grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-center lg:px-8">
          <div>
            <h1 className="text-4xl font-extrabold leading-tight tracking-tight md:text-5xl">
              Logez près de ce qui fait <span className="text-orange-300">votre journée</span>
            </h1>
            <p className="mt-4 max-w-xl text-base text-orange-50/90 md:text-lg">
              Indiquez un lieu que vous connaissez. CentralLoc affiche les biens autour, avec leur distance et leur note sanitaire.
            </p>
          </div>
          <div className="min-w-0 space-y-4 rounded-3xl bg-white/10 p-4 backdrop-blur sm:p-6">
            <p className="text-sm font-semibold">Autour d’un lieu</p>
            <PlaceSearch />
            <p className="pt-2 text-sm font-semibold">Ou par ville et type de bien</p>
            <div className="text-ink"><SearchBar /></div>
          </div>
        </div>
      </section>

      {areas.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
          <h2 className="mb-4 text-2xl font-bold">Explorer par localité</h2>
          <ul className="flex gap-3 overflow-x-auto pb-2">
            {areas.map((a) => (
              <li key={a.location} className="flex-shrink-0">
                <Link href={`/search?location=${encodeURIComponent(a.location)}&view=map`} className="block min-w-44 rounded-2xl border border-zinc-200 p-4 hover:border-brand">
                  <MapPin className="mb-2 h-5 w-5 text-brand" />
                  <span className="block font-semibold text-ink">{a.location}</span>
                  <span className="text-sm text-muted">{a._count._all} bien{a._count._all > 1 ? "s" : ""}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {hasError || isEmpty ? (
        <section className="max-w-xl mx-auto px-4 py-16 text-center">
          <h2 className="text-xl font-bold mb-2">
            {hasError ? "Les annonces sont momentanément indisponibles" : "Aucune annonce pour le moment"}
          </h2>
          <p className="text-muted mb-6">
            {hasError ? "Merci de réessayer dans quelques instants." : "Les premiers biens seront bientôt en ligne."}
          </p>
          {hasError && (
            <a href="/" className="inline-flex items-center justify-center h-11 px-6 rounded-full bg-brand text-white font-semibold hover:bg-brand-dark">
              Réessayer
            </a>
          )}
        </section>
      ) : (
        <>
          {featuredProperties.length > 0 && (
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
              <h2 className="text-2xl font-bold mb-6">{featuredProperties.length < 6 ? "Nos biens" : "Derniers ajouts"}</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {featuredProperties.map((property: any) => (
                  <PropertyCard key={property.id} property={property} />
                ))}
              </div>
            </section>
          )}
          {featuredProperties.length >= 6 && popularProperties.length > 0 && (
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
              <h2 className="text-2xl font-bold mb-6">Les plus consultés</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {popularProperties.map((property: any) => (
                  <PropertyCard key={property.id} property={property} />
                ))}
              </div>
            </section>
          )}
        </>
      )}

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {promises.map(({ icon: Icon, title, text }) => (
            <div key={title} className="rounded-2xl border border-zinc-200 p-6">
              <Icon className="w-6 h-6 text-brand mb-3" />
              <h3 className="font-bold mb-1">{title}</h3>
              <p className="text-muted text-sm">{text}</p>
            </div>
          ))}
        </div>
      </section>

    </main>
  );
}
