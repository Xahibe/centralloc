import Link from "next/link";
import { SmartImage } from "./Eco";
import { SanitaryBadge } from "./SanitaryBadge";
import { MapPin, Sparkles } from "lucide-react";
import { priceOf } from "@/lib/utils";
import { FavoriteButton } from "./FavoriteButton";

interface PropertyCardProps {
  property: {
    id: string;
    title: string;
    location: string;
    pricePerMonth: number | null;
    pricePerNight?: number | null;
    sanitaryScore: number;
    sanitaryControlDate?: string | Date | null;
    createdAt?: string | Date;
    photos: { url: string }[];
    agency: { name: string };
    distance?: number;
  };
}

export function PropertyCard({ property }: PropertyCardProps) {
  const mainPhoto = property.photos[0]?.url || "/no-photo.svg";

  const isNew =
    property.createdAt &&
    new Date(property.createdAt).getTime() > Date.now() - 7 * 24 * 60 * 60 * 1000;

  return (
    <Link
      href={`/property/${property.id}`}
      className="group flex h-full flex-col bg-white rounded-2xl overflow-hidden border border-zinc-200 hover:shadow-md transition-shadow duration-200 relative"
    >
      {/* Badge Nouveau */}
      {isNew && (
        <div className="absolute top-3 left-3 z-10 flex items-center gap-1 bg-brand text-white text-xs font-semibold px-2.5 py-1 rounded-full shadow-md">
          <Sparkles className="w-3.5 h-3.5" />
          Nouveau
        </div>
      )}

      {/* Bouton favori */}
      <div className="absolute top-3 right-3 z-10">
        <FavoriteButton propertyId={property.id} />
      </div>

      <div className="aspect-[4/3] relative">
        <SmartImage
          src={mainPhoto}
          alt={property.title}
          fill
          unoptimized={mainPhoto.endsWith(".svg")}
          className="object-cover group-hover:scale-105 transition-transform duration-300"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        />
      </div>

      <div className="p-3 sm:p-4 space-y-2">
        <h3 className="font-semibold text-base sm:text-lg text-gray-900 leading-snug line-clamp-2 sm:min-h-[2.75em]">
          {property.title}
        </h3>
        <div className="flex items-center gap-1 text-gray-500 text-xs sm:text-sm">
          <MapPin className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" />
          <span className="truncate">{property.location}</span>
          {property.distance != null && (
            <span className="ml-auto flex-shrink-0 font-medium text-brand">
              {property.distance < 1000 ? `${property.distance} m` : `${(property.distance / 1000).toFixed(1).replace(".", ",")} km`}
            </span>
          )}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 pt-3">
          {property.sanitaryControlDate && <SanitaryBadge score={property.sanitaryScore} compact />}
          <div className="ml-auto text-right">
            <p className="font-semibold text-sm sm:text-base text-gray-900 whitespace-nowrap">
              {priceOf(property).label}
              <span className="text-xs text-gray-500 font-normal ml-px">{priceOf(property).unit && `/${priceOf(property).unit}`}</span>
            </p>
          </div>
        </div>
      </div>
    </Link>
  );
}