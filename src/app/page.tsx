import { HeroPhrase } from "@/components/HeroPhrase";
import { TypeCards } from "@/components/TypeCards";
import { PropertyCard } from "@/components/PropertyCard";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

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
    { title: "Des photos sur chaque fiche", text: "Voyez le bien avant de vous déplacer." },
    { title: "Une note sanitaire", text: "Chaque fiche affiche une note sur 5 pour l'état sanitaire." },
    { title: "Vos distances", text: "Indiquez jusqu’à trois lieux : chaque bien affiche sa distance à vol d’oiseau." },
  ];

  return (
    <main>
      <section className="overflow-hidden bg-ink text-white">
        <HeroPhrase />
        <TypeCards />
      </section>

      {areas.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 lg:px-8 lg:pt-20">
          <h2 className="mb-6 text-4xl font-extrabold tracking-[-0.03em] sm:text-6xl">Où cherchez-vous ?</h2>
          <ul className="rule">
            {areas.map((a) => (
              <li key={a.location} className="reveal">
                <Link prefetch={false} href={`/search?location=${encodeURIComponent(a.location)}&view=map`} className="group flex items-center gap-4 border-b border-zinc-300 py-4 transition-[padding] hover:pl-4 hover:text-brand motion-reduce:transition-none sm:py-5">
                  <span className="min-w-0 flex-1 text-2xl font-bold tracking-tight sm:text-4xl">{a.location}</span>
                  <span className="flex-shrink-0 text-sm text-muted sm:text-base">{a._count._all} bien{a._count._all > 1 ? "s" : ""}</span>
                  <ArrowUpRight className="h-6 w-6 flex-shrink-0 sm:h-8 sm:w-8" aria-hidden />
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
              <h2 className="mb-6 text-4xl font-extrabold tracking-[-0.03em] sm:text-6xl">{featuredProperties.length < 6 ? "Nos biens" : "Derniers ajouts"}</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {featuredProperties.map((property: any) => (
                  <PropertyCard key={property.id} property={property} />
                ))}
              </div>
            </section>
          )}
          {featuredProperties.length >= 6 && popularProperties.length > 0 && (
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
              <h2 className="mb-6 text-4xl font-extrabold tracking-[-0.03em] sm:text-6xl">Les plus consultés</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {popularProperties.map((property: any) => (
                  <PropertyCard key={property.id} property={property} />
                ))}
              </div>
            </section>
          )}
        </>
      )}

      <section className="mx-auto grid max-w-7xl gap-8 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8 lg:py-20">
        <h2 className="text-balance text-4xl font-extrabold leading-[1.02] tracking-[-0.03em] sm:text-6xl">Tout voir avant de se <span className="text-brand">déplacer</span>.</h2>
        <ol className="rule">
          {promises.map(({ title, text }, i) => (
            <li key={title} className="reveal flex gap-5 border-b border-zinc-300 py-5">
              <span className="w-8 flex-shrink-0 text-sm font-bold text-brand">0{i + 1}</span>
              <div>
                <h3 className="text-xl font-bold">{title}</h3>
                <p className="mt-1 text-muted">{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

    </main>
  );
}
