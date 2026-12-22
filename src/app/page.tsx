import { SearchBar } from "@/components/SearchBar";
import { PropertyCard } from "@/components/PropertyCard";
import Link from "next/link";
import { MapPin, ShieldCheck, Images } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let featuredProperties: any[] = [];
  let popularProperties: any[] = [];
  let hasError = false;

  try {
    const { prisma } = await import("@/lib/prisma");
    [featuredProperties, popularProperties] = await Promise.all([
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
      <section className="bg-surface py-14 md:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-4">
            Trouvez votre chez-vous, en un clic
          </h1>
          <p className="text-base md:text-xl text-muted mb-8 max-w-2xl mx-auto">
            CentralLoc rassemble les biens à louer proposés par des agences et des hôtels.
          </p>
          <div className="max-w-2xl mx-auto">
            <SearchBar />
          </div>
        </div>
      </section>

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
              <h2 className="text-2xl font-bold mb-6">Biens en vedette</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {featuredProperties.map((property: any) => (
                  <PropertyCard key={property.id} property={property} />
                ))}
              </div>
            </section>
          )}
          {popularProperties.length > 0 && (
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

      <section className="bg-surface py-12 text-center px-4">
        <h2 className="text-2xl font-bold mb-2">Vous êtes une agence ou un hôtel ?</h2>
        <p className="text-muted mb-6">Présentez vos biens sur CentralLoc.</p>
        <Link href="/about" className="inline-flex items-center justify-center h-11 px-6 rounded-full border-2 border-brand text-brand font-semibold hover:bg-brand hover:text-white">
          En savoir plus
        </Link>
      </section>
    </main>
  );
}
