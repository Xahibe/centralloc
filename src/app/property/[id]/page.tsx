import type { Metadata } from "next";
import { cache } from "react";
import { prisma } from "@/lib/prisma";
import { JsonLd } from "@/components/JsonLd";
import { SITE_URL, absolute, breadcrumb, cityOf, cityPath, pageMeta } from "@/lib/seo";
import { notFound } from "next/navigation";
import { ImageGallery } from "@/components/ImageGallery";
import { SanitaryBadge } from "@/components/SanitaryBadge";
import { AgencyInfo } from "@/components/AgencyInfo";
import { ContactForm } from "@/components/ContactForm";
import { AvailabilityCalendar } from "@/components/AvailabilityCalendar";
import { ReviewList } from "@/components/ReviewList";
import { PropertyCard } from "@/components/PropertyCard";
import { MapClientWrapper } from "@/components/MapClientWrapper";
import { ShareButtons } from "@/components/ShareButtons";
import { formatPrice, priceOf } from "@/lib/utils";
import { EstablishmentSection } from "@/components/EstablishmentSection";
import { ESTABLISHMENTS, type Establishment } from "@/content/establishments";
import { FavoriteButton } from "@/components/FavoriteButton";
import { StateMessage } from "@/components/StateMessage";
import { DayDistances } from "@/components/DayDistances";
import { EntryCost, SanitaryLog, WhatsAppButton } from "@/components/PropertyExtras";
import { PROPERTY_TYPES, AMENITY_LABELS } from "@/lib/propertyLabels";
import Link from "next/link";
import { Wifi, Wind, Car, ChefHat, Check, ChevronLeft, MapPin, WifiOff } from "lucide-react";

export const dynamic = "force-dynamic";

// Une seule lecture en base, partagée entre les balises et la page.
const getProperty = cache((id: string): Promise<any> =>
  prisma.property.findUnique({
    where: { id: id },
    include: {
      photos: { orderBy: { order: "asc" } },
      agency: {
        select: {
          id: true,
          name: true,
          logoUrl: true,
          phone: true,
          contactEmail: true,
          verified: true,
        },
      },
      availability: {
        where: { date: { gte: new Date() } },
        select: { date: true, status: true },
      },
      reviews: {
        include: { lead: { select: { clientName: true } } },
        orderBy: { createdAt: "desc" },
      },
    },
  })
);

interface Props {
  params: { id: string };
}

const describe = (p: any) => {
  const facts = [
    p.bedrooms && `${p.bedrooms} chambre${p.bedrooms > 1 ? "s" : ""}`,
    p.area && `${p.area} m²`,
    ...p.amenities.slice(0, 3).map((a: string) => (AMENITY_LABELS[a] || a)),
  ].filter(Boolean);
  const price = priceOf(p);
  return `${PROPERTY_TYPES[p.type] || p.type} à louer à ${p.location}${facts.length ? ` : ${facts.join(", ")}` : ""}. ${price.unit ? `${price.label} par ${price.unit}` : price.label}. Photos et disponibilités sur CentralLoc.`;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  let p: any;
  try {
    p = await getProperty(params.id);
  } catch {
    return { title: "Annonce" };
  }
  // Annonce absente ou masquée : page « introuvable », marquée noindex par Next.
  if (!p?.published) notFound();
  const city = cityOf(p.location);
  return pageMeta({
    title: p.title.toLowerCase().includes(city.toLowerCase()) ? p.title : `${p.title}, ${city}`,
    description: describe(p),
    path: `/property/${p.id}`,
    image: p.photos[0] && { url: p.photos[0].url, alt: p.title },
  });
}

const PLACE_TYPES: Record<string, string> = { APARTMENT: "Apartment", HOUSE: "House", VILLA: "House", HOTEL_ROOM: "HotelRoom" };

/** Fiche lisible par les moteurs : uniquement ce que la page affiche déjà. */
function structuredData(p: any, establishment?: Establishment) {
  const price = priceOf(p);
  const address = { "@type": "PostalAddress", streetAddress: p.address || undefined, addressLocality: cityOf(p.location), addressCountry: establishment?.country };
  const geo = p.latitude != null && p.longitude != null ? { "@type": "GeoCoordinates", latitude: p.latitude, longitude: p.longitude } : undefined;
  const image = p.photos.map((x: any) => absolute(x.url));
  const place = {
    "@type": PLACE_TYPES[p.type] || "Accommodation",
    name: p.title, description: p.description, url: absolute(`/property/${p.id}`), image, address, geo,
    numberOfBedrooms: p.bedrooms || undefined,
    numberOfBathroomsTotal: p.bathrooms || undefined,
    floorSize: p.area ? { "@type": "QuantitativeValue", value: p.area, unitCode: "MTK" } : undefined,
    amenityFeature: p.amenities.map((a: string) => ({ "@type": "LocationFeatureSpecification", name: AMENITY_LABELS[a] || a, value: true })),
  };
  return [
    breadcrumb([["Accueil", "/"], [cityOf(p.location), cityPath(p.location)], [p.title, `/property/${p.id}`]]),
    establishment
      ? { "@type": "LodgingBusiness", name: establishment.name, url: establishment.website, telephone: p.agency.phone || undefined, image, address, geo, priceRange: price.unit ? `${price.label} par ${price.unit}` : undefined, containsPlace: place }
      : place,
  ];
}

export default async function PropertyDetailPage({ params }: Props) {
  let property: any = null;
  let similarProperties: any[] = [];

  try {
    property = await getProperty(params.id);

    if (property?.published) {
    // Biens similaires
    similarProperties = await prisma.property.findMany({
      where: {
        published: true,
        id: { not: property.id },
        location: { startsWith: property.location?.split(",")[0] || "" },
        type: property.type,
        agency: { active: true },
      },
      include: {
        photos: { take: 1, orderBy: { order: "asc" } },
        agency: { select: { name: true } },
      },
      take: 2,
    });

    // Incrémenter les vues
    try {
      await prisma.property.update({
        where: { id: property.id },
        data: { views: { increment: 1 } },
      });
    } catch (e) {}
    }
  } catch (error) {
    console.error(error);
    return (
      <main className="mx-auto max-w-xl px-4 py-16">
        <StateMessage icon={WifiOff} title="Cette annonce ne se charge pas" text="Le problème vient de notre côté. Réessayez dans quelques instants.">
          <a href={`/property/${params.id}`} className="rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white">Réessayer</a>
        </StateMessage>
      </main>
    );
  }

  // Hors du try : notFound() doit pouvoir interrompre le rendu (vraie page 404).
  if (!property || !property.published) notFound();

  // On affiche la note réelle (sur 5), telle que saisie lors du contrôle.
  const displayScore = property.sanitaryScore;

  const unavailableDates = property.availability
    .filter((d: any) => d.status === "UNAVAILABLE")
    .map((d: any) => d.date);

  const amenityIcons: Record<string, React.ReactNode> = {
    WiFi: <Wifi className="w-5 h-5" />,
    AC: <Wind className="w-5 h-5" />,
    Parking: <Car className="w-5 h-5" />,
    Cuisine: <ChefHat className="w-5 h-5" />,
      };

  const price = priceOf(property);
  const establishment = ESTABLISHMENTS[property.agencyId];
  const baseUrl = SITE_URL;
  const captions = new Map(establishment?.tour.flatMap((t) => t.photos.map((x) => [x.src, x.alt] as const)));
  const galleryImages = property.photos.map((p: any, i: number) => ({
    url: p.url,
    alt: captions.get(p.url) || `${property.title}, photo ${i + 1}`,
  }));

  return (
    <main className="bg-white">
      <JsonLd graph={structuredData(property, establishment)} />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 lg:py-8">
        <div className="mb-3 flex items-center justify-between">
          <Link href="/search" className="inline-flex items-center gap-1 py-2 text-sm font-medium text-muted hover:text-brand">
            <ChevronLeft className="h-4 w-4" /> Tous les biens
          </Link>
          <FavoriteButton propertyId={property.id} />
        </div>
        <div className="lg:grid lg:grid-cols-3 lg:gap-8">
          <div className="lg:col-span-2 min-w-0 space-y-8">
            <ImageGallery images={galleryImages} />
            <div>
              <p className="text-sm font-semibold text-brand">{PROPERTY_TYPES[property.type] || property.type}</p>
              <h1 className="mt-1 text-balance text-3xl font-extrabold leading-[1.05] tracking-[-0.03em] text-ink sm:text-5xl">{property.title}</h1>
              <p className="mt-2 flex items-center gap-1 text-muted">
                <MapPin className="h-4 w-4 flex-shrink-0" /> <Link href={cityPath(property.location)} className="underline-offset-4 hover:text-brand hover:underline">{property.location}</Link>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {property.sanitaryControlDate && <SanitaryBadge score={displayScore} />}
              <span className="text-sm text-gray-500">
                par {property.agency.name}
              </span>
            </div>

            {/* Description */}
            <div>
              <h2 className="text-xl font-semibold mb-2">Description</h2>
              <p className="text-gray-700 whitespace-pre-line">
                {property.description}
              </p>
            </div>

            {/* Caractéristiques */}
            <div className="grid grid-cols-3 gap-3">
              {property.area && (
                <div className="bg-surface p-3 sm:p-4 rounded-2xl text-center">
                  <p className="text-2xl font-bold">{property.area}</p>
                  <p className="text-xs text-gray-600">m²</p>
                </div>
              )}
              {property.bedrooms && (
                <div className="bg-surface p-3 sm:p-4 rounded-2xl text-center">
                  <p className="text-2xl font-bold">{property.bedrooms}</p>
                  <p className="text-xs text-gray-600">chambre{property.bedrooms > 1 ? "s" : ""}</p>
                </div>
              )}
              {property.bathrooms && (
                <div className="bg-surface p-3 sm:p-4 rounded-2xl text-center">
                  <p className="text-2xl font-bold">{property.bathrooms}</p>
                  <p className="text-xs text-gray-600">salle{property.bathrooms > 1 ? "s" : ""} de bain</p>
                </div>
              )}
            </div>

            {/* Équipements */}
            {property.amenities?.length > 0 && (
              <div>
                <h2 className="text-xl font-semibold mb-4">Équipements</h2>
                <ul className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {property.amenities.map((a: string) => (
                    <li
                      key={a}
                      className="flex items-center gap-2 text-sm bg-gray-50 rounded-xl px-3 py-2"
                    >
                      {amenityIcons[a] || <Check className="w-5 h-5" />} {AMENITY_LABELS[a] || a}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {property.latitude != null && property.longitude != null && (
              <DayDistances latitude={property.latitude} longitude={property.longitude} />
            )}

            {property.sanitaryControlDate && <SanitaryLog score={displayScore} comment={property.sanitaryComment} date={property.sanitaryControlDate} />}

            {establishment && <EstablishmentSection data={establishment} />}

            {property.pricePerMonth && <EntryCost rent={property.pricePerMonth} deposit={property.depositMonths} advance={property.advanceMonths} fee={property.agencyFee} />}

            {/* Calendrier + disponibilité */}
            <div>
              <h2 className="text-xl font-semibold mb-4">Disponibilités</h2>
              <p className="text-sm text-muted mb-3">Confirmez vos dates avec l’agence avant tout engagement.</p>
              <AvailabilityCalendar unavailableDates={unavailableDates} />
            </div>

            {/* Carte */}
            {property.latitude != null && property.longitude != null && (
              <div>
                <h2 className="text-xl font-semibold mb-4">Localisation</h2>
                <MapClientWrapper
                  latitude={property.latitude}
                  longitude={property.longitude}
                  title={property.title}
                  similarMarkers={similarProperties
                    .filter((p: any) => p.latitude && p.longitude)
                    .map((p: any) => ({
                      latitude: p.latitude!,
                      longitude: p.longitude!,
                      title: p.title,
                      price: priceOf(p).amount,
                    }))}
                />
              </div>
            )}

            {/* Avis */}
            {property.reviews?.length > 0 && (
              <ReviewList reviews={property.reviews} />
            )}

            {/* Biens similaires */}
            {similarProperties.length > 0 && (
              <div>
                <h2 className="text-xl font-semibold mb-4">Biens similaires</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {similarProperties.map((p: any) => (
                    <PropertyCard key={p.id} property={p} />
                  ))}
                </div>
              </div>
            )}

            {/* Boutons de partage */}
            <ShareButtons
              url={`${baseUrl}/property/${property.id}`}
              title={property.title}
            />
          </div>

          {/* Colonne droite : réservation */}
          <div id="contact" className="mt-8 lg:mt-0 scroll-mt-20">
            <div className="lg:sticky lg:top-24 space-y-6">
              <div className="bg-white rounded-2xl shadow-lg border border-zinc-200 p-5 sm:p-6 space-y-5">
                <AgencyInfo agency={property.agency} />
                <div>
                  <p className="text-sm text-gray-500">{price.unit === "nuit" ? "Tarif par nuit" : "Loyer par mois"}</p>
                  <p className="text-3xl font-bold">
                    {price.label}
                  </p>
                  {property.pricePerMonth && property.pricePerNight && (
                    <p className="text-sm text-gray-500">
                      ou {formatPrice(property.pricePerNight)} / nuit
                    </p>
                  )}
                </div>
                {!establishment?.hideWhatsApp && <WhatsAppButton phone={property.agency.phone} title={property.title} url={`${baseUrl}/property/${property.id}`} />}
                <ContactForm
                  propertyId={property.id}
                  agencyId={property.agencyId}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile : prix et contact toujours à portée de pouce */}
      <div data-contact-bar className="lg:hidden fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-3 border-t border-zinc-200 bg-white px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <p className="min-w-0">
          <span className="block truncate text-lg font-bold text-ink">{price.label}</span>
          <span className="text-xs text-muted">{price.unit && `par ${price.unit}`}</span>
        </p>
        <a href="#contact" className="flex-shrink-0 rounded-full bg-brand px-6 py-3 text-sm font-semibold text-white">Contacter</a>
      </div>
    </main>
  );
}