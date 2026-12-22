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
    window.dispatchEvent(new Event("favorites-changed"));
  };

  return (
    <button
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggle();
      }}
      className="p-2 rounded-full bg-white/80 hover:bg-white shadow-sm transition"
      aria-label={fav ? "Retirer des favoris" : "Ajouter aux favoris"}
      aria-pressed={fav}
    >
      <Heart
        className={`w-5 h-5 ${
          fav ? "fill-brand text-brand" : "text-gray-400"
        }`}
      />
    </button>
  );
}