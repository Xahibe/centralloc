"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function SearchFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const handleSubmit = useCallback(
    (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      const formData = new FormData(e.currentTarget);
      const params = new URLSearchParams();

      const location = formData.get("location") as string;
      const type = formData.get("type") as string;
      const minPrice = formData.get("minPrice") as string;
      const maxPrice = formData.get("maxPrice") as string;
      const sanitaryScore = formData.get("sanitaryScore") as string;

      if (location) params.set("location", location);
      if (type) params.set("type", type);
      if (minPrice) params.set("minPrice", minPrice);
      if (maxPrice) params.set("maxPrice", maxPrice);
      if (sanitaryScore) params.set("sanitaryScore", sanitaryScore);

      router.push(`/search?${params.toString()}`);
    },
    [router]
  );

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 sm:space-y-6 p-4 sm:p-5 bg-white rounded-3xl shadow-sm border border-gray-200"
    >
      <h3 className="font-semibold text-gray-900 text-sm sm:text-base">
        Filtres
      </h3>

      <div>
        <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
          Localité
        </label>
        <Input
          name="location"
          defaultValue={searchParams.get("location") || ""}
          placeholder="Ex: Abidjan"
          className="text-xs sm:text-sm"
        />
      </div>

      <div>
        <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
          Type de bien
        </label>
        <select
          name="type"
          defaultValue={searchParams.get("type") || ""}
          className="w-full h-10 rounded-full border border-gray-300 px-3 text-xs sm:text-sm text-gray-700 bg-white"
        >
          <option value="">Tous</option>
          <option value="APARTMENT">Appartement</option>
          <option value="HOUSE">Maison</option>
          <option value="HOTEL_ROOM">Chambre d'hôtel</option>
          <option value="VILLA">Villa</option>
        </select>
      </div>

      <div className="flex gap-2">
        <div className="flex-1">
          <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
            Prix min (XOF)
          </label>
          <Input
            name="minPrice"
            type="number"
            defaultValue={searchParams.get("minPrice") || ""}
            placeholder="0"
            className="text-xs sm:text-sm"
          />
        </div>
        <div className="flex-1">
          <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
            Prix max (XOF)
          </label>
          <Input
            name="maxPrice"
            type="number"
            defaultValue={searchParams.get("maxPrice") || ""}
            placeholder="500000"
            className="text-xs sm:text-sm"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
          Note sanitaire min
        </label>
        <select
          name="sanitaryScore"
          defaultValue={searchParams.get("sanitaryScore") || ""}
          className="w-full h-10 rounded-full border border-gray-300 px-3 text-xs sm:text-sm text-gray-700 bg-white"
        >
          <option value="">Toutes</option>
          <option value="5">5 (Excellent)</option>
          <option value="4">4 et +</option>
          <option value="3">3 et +</option>
          <option value="2">2 et +</option>
          <option value="1">1 et +</option>
        </select>
      </div>

      <Button type="submit" className="w-full text-sm" size="sm">
        Appliquer
      </Button>
    </form>
  );
}