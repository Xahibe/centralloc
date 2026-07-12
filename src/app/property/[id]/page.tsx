import { ImageGallery } from "@/components/ImageGallery";
import { SanitaryBadge } from "@/components/SanitaryBadge";
import { AgencyInfo } from "@/components/AgencyInfo";
import { ContactForm } from "@/components/ContactForm";
import { AvailabilityCalendar } from "@/components/AvailabilityCalendar";
import { ReviewList } from "@/components/ReviewList";
import { PropertyCard } from "@/components/PropertyCard";
import { MapClientWrapper } from "@/components/MapClientWrapper";
import { Wifi, Wind, Car, ChefHat, ShieldCheck } from "lucide-react";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

interface Props { params: { id: string } }

export default async function PropertyDetailPage({ params }: Props) {
  let property: any = null;
  let similarProperties: any[] = [];
  let weightedScore = 0;

  try {
    const { prisma } = await import("@/lib/prisma");
    const { calculateWeightedSanitaryScore } = await import("@/lib/utils");
    property = await prisma.property.findUnique({
      where: { id: params.id },
      include: {
        photos: { orderBy: { order: "asc" } },
        agency: { select: { id: true, name: true, logoUrl: true, phone: true, contactEmail: true, verified: true } },
        availability: { where: { date: { gte: new Date() }, status: "UNAVAILABLE" }, select: { date: true } },
        reviews: { include: { lead: { select: { clientName: true } } }, orderBy: { createdAt: "desc" } },
      },
    });
    if (!property || !property.published) notFound();

    weightedScore = calculateWeightedSanitaryScore(property.sanitaryScore, property.sanitaryControlDate);

    // Incrémenter les vues
    try { await prisma.property.update({ where: { id: property.id }, data: { views: { increment: 1 } } }); } catch (e) {}

    // Biens similaires
    similarProperties = await prisma.property.findMany({
      where: { published: true, id: { not: property.id }, location: { startsWith: property.location?.split(",")[0] || "" }, type: property.type, agency: { active: true } },
      include: { photos: { take: 1, orderBy: { order: "asc" } }, agency: { select: { name: true } } },
      take: 3,
    });
  } catch (error) {
    console.error(error);
    return <div className="text-center py-20">Erreur de chargement.</div>;
  }

  const { formatPrice } = await import("@/lib/utils");
  const unavailableDates = property.availability.map((a: any) => a.date);
  const galleryImages = property.photos.map((p: any) => ({ url: p.url, alt: property.title }));

  const amenityIcons: Record<string, React.ReactNode> = {
    WiFi: <Wifi className="w-5 h-5" />, AC: <Wind className="w-5 h-5" />, Parking: <Car className="w-5 h-5" />,
    Cuisine: <ChefHat className="w-5 h-5" />, Piscine: <ShieldCheck className="w-5 h-5" />,
    Jardin: <ShieldCheck className="w-5 h-5" />, Terrasse: <ShieldCheck className="w-5 h-5" />,
  };

  return (
    <main className="min-h-screen bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
        <ImageGallery images={galleryImages} />
        <div className="lg:grid lg:grid-cols-3 lg:gap-8 mt-6">
          <div className="lg:col-span-2 space-y-6">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold">{property.title}</h1>
              <p className="text-lg text-gray-600 mt-1">{property.location}</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <SanitaryBadge score={Math.round(weightedScore)} comment={property.sanitaryComment} date={property.sanitaryControlDate} showDetails />
              <span className="text-sm text-gray-500">par {property.agency.name}</span>
            </div>
            <div><h2 className="text-xl font-semibold mb-2">Description</h2><p className="text-gray-700 whitespace-pre-line">{property.description}</p></div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {property.area && <div className="bg-gray-50 p-4 rounded-2xl text-center"><p className="text-2xl font-bold">{property.area}</p><p className="text-xs text-gray-600">m²</p></div>}
              {property.bedrooms && <div className="bg-gray-50 p-4 rounded-2xl text-center"><p className="text-2xl font-bold">{property.bedrooms}</p><p className="text-xs text-gray-600">chambres</p></div>}
              {property.bathrooms && <div className="bg-gray-50 p-4 rounded-2xl text-center"><p className="text-2xl font-bold">{property.bathrooms}</p><p className="text-xs text-gray-600">sdb</p></div>}
            </div>
            {property.amenities?.length > 0 && (
              <div>
                <h2 className="text-xl font-semibold mb-4">Équipements</h2>
                <ul className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {property.amenities.map((a: string) => (
                    <li key={a} className="flex items-center gap-2 text-sm bg-gray-50 rounded-xl px-3 py-2">{amenityIcons[a] || "•"} {a}</li>
                  ))}
                </ul>
              </div>
            )}
            <AvailabilityCalendar unavailableDates={unavailableDates} />
            {property.latitude != null && property.longitude != null && (
              <div>
                <h2 className="text-xl font-semibold mb-4">Localisation</h2>
                <MapClientWrapper latitude={property.latitude} longitude={property.longitude} title={property.title} />
              </div>
            )}
            {property.reviews?.length > 0 && <ReviewList reviews={property.reviews} />}
            {similarProperties.length > 0 && (
              <div>
                <h2 className="text-xl font-semibold mb-4">Biens similaires</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {similarProperties.map((p: any) => <PropertyCard key={p.id} property={p} />)}
                </div>
              </div>
            )}
          </div>
          <div className="mt-8 lg:mt-0">
            <div className="sticky top-8 space-y-6">
              <div className="bg-white rounded-3xl shadow-lg border p-6 space-y-6">
                <AgencyInfo agency={property.agency} />
                <div>
                  <p className="text-sm text-gray-500">Prix par mois</p>
                  <p className="text-3xl font-bold">{formatPrice(property.pricePerMonth)}</p>
                  {property.pricePerNight && <p className="text-sm text-gray-500">ou {formatPrice(property.pricePerNight)} / nuit</p>}
                </div>
                <ContactForm propertyId={property.id} agencyId={property.agencyId} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}