import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import dynamicMap from "next/dynamic";
import { ImageGallery } from "@/components/ImageGallery";
import { SanitaryBadge } from "@/components/SanitaryBadge";
import { AgencyInfo } from "@/components/AgencyInfo";
import { ContactForm } from "@/components/ContactForm";
import { AvailabilityCalendar } from "@/components/AvailabilityCalendar";
import { ReviewList } from "@/components/ReviewList";
import { formatPrice, calculateWeightedSanitaryScore } from "@/lib/utils";
import { Wifi, Wind, Car, ChefHat, ShieldCheck } from "lucide-react";
import type { Property, Photo, Agency, Availability, Review, Lead } from "@prisma/client";

// Import dynamique pour éviter "window is not defined"
const MapClient = dynamicMap(
  () => import("@/components/MapClient").then((mod) => mod.MapClient),
  { ssr: false }
);

export const dynamic = "force-dynamic";

interface PropertyDetailPageProps {
  params: { id: string };
}

type PropertyFull = Property & {
  photos: Photo[];
  agency: Pick<Agency, "id" | "name" | "logoUrl" | "phone" | "contactEmail" | "verified">;
  availability: Pick<Availability, "date" | "status">[];
  reviews: (Review & { lead: Pick<Lead, "clientName"> })[];
};

export default async function PropertyDetailPage({
  params,
}: PropertyDetailPageProps) {
  let property: PropertyFull | null = null;

  try {
    property = await prisma.property.findUnique({
      where: { id: params.id },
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
          where: { date: { gte: new Date() }, status: "UNAVAILABLE" },
          select: { date: true, status: true },
        },
        reviews: {
          include: { lead: { select: { clientName: true } } },
          orderBy: { createdAt: "desc" },
        },
      },
    });
  } catch (error) {
    console.error("Erreur chargement propriété :", error);
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold text-gray-900">Erreur</h2>
        <p className="text-gray-600">Impossible de charger ce bien.</p>
      </div>
    );
  }

  if (!property || !property.published) {
    notFound();
  }

  // Incrémentation des vues
  try {
    await prisma.property.update({
      where: { id: property.id },
      data: { views: { increment: 1 } },
    });
  } catch (viewError) {
    console.error("Erreur mise à jour des vues :", viewError);
  }

  const unavailableDates = property.availability.map((a) => a.date);
  const galleryImages = property.photos.map((p) => ({
    url: p.url,
    alt: property.title,
  }));

  // Score sanitaire pondéré
  const weightedScore = calculateWeightedSanitaryScore(
    property.sanitaryScore,
    property.sanitaryControlDate
  );
  const displayScore = Math.round(weightedScore);

  const amenityIcons: Record<string, React.ReactNode> = {
    WiFi: <Wifi className="w-5 h-5" />,
    AC: <Wind className="w-5 h-5" />,
    Parking: <Car className="w-5 h-5" />,
    Cuisine: <ChefHat className="w-5 h-5" />,
    Piscine: <ShieldCheck className="w-5 h-5" />,
    Jardin: <ShieldCheck className="w-5 h-5" />,
    Terrasse: <ShieldCheck className="w-5 h-5" />,
  };

  return (
    <main className="min-h-screen bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
        <ImageGallery images={galleryImages} />

        <div className="lg:grid lg:grid-cols-3 lg:gap-8 mt-6">
          {/* Colonne gauche */}
          <div className="lg:col-span-2 space-y-6">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
                {property.title}
              </h1>
              <p className="text-lg text-gray-600 mt-1">{property.location}</p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <SanitaryBadge
                score={displayScore}
                comment={property.sanitaryComment}
                date={property.sanitaryControlDate}
                showDetails
              />
              <span className="text-sm text-gray-500">
                par {property.agency.name}
              </span>
            </div>

            {/* Description */}
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">
                Description
              </h2>
              <p className="text-gray-700 whitespace-pre-line">
                {property.description}
              </p>
            </div>

            {/* Caractéristiques */}
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Caractéristiques
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {property.area && (
                  <div className="bg-gray-50 rounded-2xl p-4 text-center">
                    <p className="text-2xl font-bold text-gray-900">
                      {property.area}
                    </p>
                    <p className="text-xs text-gray-600">m²</p>
                  </div>
                )}
                {property.bedrooms && (
                  <div className="bg-gray-50 rounded-2xl p-4 text-center">
                    <p className="text-2xl font-bold text-gray-900">
                      {property.bedrooms}
                    </p>
                    <p className="text-xs text-gray-600">chambre(s)</p>
                  </div>
                )}
                {property.bathrooms && (
                  <div className="bg-gray-50 rounded-2xl p-4 text-center">
                    <p className="text-2xl font-bold text-gray-900">
                      {property.bathrooms}
                    </p>
                    <p className="text-xs text-gray-600">sdb</p>
                  </div>
                )}
              </div>
            </div>

            {/* Équipements */}
            {property.amenities.length > 0 && (
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-4">
                  Équipements
                </h2>
                <ul className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {property.amenities.map((a: string) => (
                    <li
                      key={a}
                      className="flex items-center gap-2 text-gray-700 text-sm bg-gray-50 rounded-xl px-3 py-2"
                    >
                      {amenityIcons[a] || "•"} {a}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Calendrier */}
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Disponibilités
              </h2>
              <AvailabilityCalendar unavailableDates={unavailableDates} />
            </div>

            {/* Carte */}
            {property.latitude != null && property.longitude != null && (
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-4">
                  Localisation
                </h2>
                <MapClient
                  latitude={property.latitude}
                  longitude={property.longitude}
                  title={property.title}
                />
              </div>
            )}

            {/* Avis */}
            {property.reviews.length > 0 && (
              <ReviewList reviews={property.reviews} />
            )}
          </div>

          {/* Colonne droite : carte de réservation */}
          <div className="mt-8 lg:mt-0">
            <div className="sticky top-8 space-y-6">
              <div className="bg-white rounded-3xl shadow-lg border border-gray-200 p-6 space-y-6">
                <AgencyInfo agency={property.agency} />

                <div>
                  <p className="text-sm text-gray-500">Prix par mois</p>
                  <p className="text-3xl font-bold text-gray-900">
                    {formatPrice(property.pricePerMonth)}
                  </p>
                  {property.pricePerNight && (
                    <p className="text-sm text-gray-500 mt-1">
                      ou {formatPrice(property.pricePerNight)} / nuit
                    </p>
                  )}
                </div>

                <div>
                  <h3 className="font-semibold text-gray-900 mb-4">
                    Intéressé ? Contactez l'agence
                  </h3>
                  <ContactForm
                    propertyId={property.id}
                    agencyId={property.agencyId}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}