import Link from "next/link";
import Image from "next/image";
import { SanitaryBadge } from "./SanitaryBadge";
import { MapPin, Sparkles } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { FavoriteButton } from "./FavoriteButton";

interface PropertyCardProps {
  property: {
    id: string;
    title: string;
    location: string;
    pricePerMonth: number;
    sanitaryScore: number;
    createdAt?: string | Date;
    photos: { url: string }[];
    agency: { name: string };
  };
}

export function PropertyCard({ property }: PropertyCardProps) {
  const mainPhoto = property.photos[0]?.url || "/sample.jpg";

  const isNew =
    property.createdAt &&
    new Date(property.createdAt).getTime() > Date.now() - 7 * 24 * 60 * 60 * 1000;

  return (
    <Link
      href={`/property/${property.id}`}
      className="group block bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-200 relative"
    >
      {/* Badge Nouveau */}
      {isNew && (
        <div className="absolute top-3 left-3 z-10 flex items-center gap-1 bg-airbnb text-white text-xs font-semibold px-2.5 py-1 rounded-full shadow-md">
          <Sparkles className="w-3.5 h-3.5" />
          Nouveau
        </div>
      )}

      {/* Bouton favori */}
      <div className="absolute top-3 right-3 z-10">
        <FavoriteButton propertyId={property.id} />
      </div>

      <div className="aspect-[4/3] relative">
        <Image
          src={mainPhoto}
          alt={property.title}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-300"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        />
      </div>

      <div className="p-3 sm:p-4 space-y-2">
        <h3 className="font-semibold text-base sm:text-lg text-gray-900 truncate">
          {property.title}
        </h3>
        <div className="flex items-center gap-1 text-gray-500 text-xs sm:text-sm">
          <MapPin className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" />
          <span className="truncate">{property.location}</span>
        </div>
        <div className="flex items-center justify-between pt-2 border-t border-gray-100 gap-2">
          <SanitaryBadge score={property.sanitaryScore} />
          <div className="text-right min-w-0">
            <p className="text-xs text-gray-500">à partir de</p>
            <p className="font-semibold text-sm sm:text-base text-gray-900 truncate">
              {formatPrice(property.pricePerMonth)}
              <span className="text-[10px] sm:text-xs text-gray-500 font-normal ml-0.5">
                /mois
              </span>
            </p>
          </div>
        </div>
      </div>
    </Link>
  );
}