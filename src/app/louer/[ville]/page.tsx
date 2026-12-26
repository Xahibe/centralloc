import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { ArrowUpRight } from "lucide-react";
import { JsonLd } from "@/components/JsonLd";
import { PropertyCard } from "@/components/PropertyCard";
import { getCities } from "@/lib/cities";
import { PROPERTY_TYPES } from "@/lib/propertyLabels";
import { absolute, breadcrumb, cityOf, districtOf, pageMeta, slugify } from "@/lib/seo";
import { priceOf } from "@/lib/utils";

export const dynamic = "force-dynamic";

const PLURALS: Record<string, string> = { APARTMENT: "appartements", HOUSE: "maisons", VILLA: "villas", HOTEL_ROOM: "chambres d’hôtel" };

interface Props { params: Promise<{ ville: string }> }

const load = cache(async (slug: string) => {
  const city = (await getCities()).find((c) => c.slug === slug);
  if (!city) return null;
  const { prisma } = await import("@/lib/prisma");
  const found = await prisma.property.findMany({
    where: { published: true, agency: { active: true }, location: { startsWith: city.name, mode: "insensitive" } },
    include: { photos: { orderBy: { order: "asc" }, take: 1 }, agency: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
    take: 60,
  });
  const properties = found.filter((p) => slugify(cityOf(p.location)) === slug);

  // Phrase écrite à partir des annonces réellement en ligne.
  const types = Array.from(new Set(properties.map((p) => (PROPERTY_TYPES[p.type] || p.type).toLowerCase())));
  const districts = Array.from(new Set(properties.map((p) => districtOf(p.location)).filter(Boolean)));
  const from = (unit: string) => properties.map(priceOf).filter((p) => p.unit === unit).sort((a, b) => a.amount - b.amount)[0];
  const prices = [from("nuit"), from("mois")].filter(Boolean).map((p) => `${p.label} par ${p.unit}`);
  const summary = [
    `${city.count} bien${city.count > 1 ? "s" : ""} à louer à ${city.name} : ${types.join(", ")}.`,
    districts.length ? `Quartier${districts.length > 1 ? "s" : ""} : ${districts.slice(0, 6).join(", ")}.` : "",
    prices.length ? `À partir de ${prices.join(" ou ")}.` : "",
  ].filter(Boolean).join(" ");
  // Le titre ne cite que les types de biens présents dans la ville.
  const plurals = Array.from(new Set(properties.map((p) => PLURALS[p.type] || "logements")));
  const list = plurals.length > 1 ? `${plurals.slice(0, -1).join(", ")} et ${plurals[plurals.length - 1]}` : plurals[0] || "logements";
  const title = `${list[0].toUpperCase()}${list.slice(1)} à louer à ${city.name}`;
  return { city, properties, summary, title };
});

export async function generateMetadata(props: Props): Promise<Metadata> {
  const params = await props.params;
  const data = await load(params.ville);
  if (!data) notFound();
  return pageMeta({
    title: data.title,
    description: `${data.summary} Photos, prix et carte sur CentralLoc.`,
    path: `/louer/${data.city.slug}`,
  });
}

export default async function CityPage(props: Props) {
  const params = await props.params;
  const data = await load(params.ville);
  if (!data) notFound();
  const { city, properties, summary } = data;
  return (
    <main className="mx-auto min-h-[60vh] max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <JsonLd graph={[
        breadcrumb([["Accueil", "/"], [city.name, `/louer/${city.slug}`]]),
        { "@type": "ItemList", itemListElement: properties.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: p.title, url: absolute(`/property/${p.id}`) })) },
      ]} />
      <h1 className="text-balance text-[clamp(2.5rem,11vw,6.5rem)] font-extrabold leading-[0.95] tracking-[-0.045em]">Louer à <span className="text-brand">{city.name}</span></h1>
      <p className="mt-5 max-w-xl text-lg text-muted">{summary}</p>
      <Link href={`/search?location=${encodeURIComponent(city.name)}&view=map`} className="mt-4 inline-flex min-h-11 items-center gap-2 font-bold hover:text-brand">Voir sur la carte <ArrowUpRight className="h-5 w-5" aria-hidden /></Link>
      <h2 className="mb-4 mt-8 text-2xl font-bold">Les annonces</h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
        {properties.map((p: any) => <PropertyCard key={p.id} property={p} />)}
      </div>
    </main>
  );
}
