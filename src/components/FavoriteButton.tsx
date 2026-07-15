"use client";
import { useState, useEffect } from "react";
import { Heart } from "lucide-react";
import { isFavorite, addFavorite, removeFavorite } from "@/lib/favorites";

export function FavoriteButton({ propertyId }: { propertyId: string }) {
  const [fav, setFav] = useState(false);

  useEffect(() => {
    setFav(isFavorite(propertyId));
  }, [propertyId]);

  const toggle = () => {
    if (fav) {
      removeFavorite(propertyId);
      setFav(false);
    } else {
      addFavorite(propertyId);
      setFav(true);
    }
  };

  return (
    <button
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggle();
      }}
      className="p-2 rounded-full bg-white/80 hover:bg-white shadow-sm transition"
      aria-label="Ajouter aux favoris"
    >
      <Heart
        className={`w-5 h-5 ${
          fav ? "fill-airbnb text-airbnb" : "text-gray-400"
        }`}
      />
    </button>
  );
}