"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PROPERTY_TYPES } from "@/lib/propertyLabels";

const selectClass =
  "w-full h-11 rounded-full border border-gray-300 bg-white px-4 text-base sm:text-sm text-gray-700 outline-none focus:border-brand";
const labelClass = "block text-sm font-medium text-gray-700 mb-1";

export function SearchFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [open, setOpen] = useState(false);
  const key = searchParams.toString();
  const activeCount = ["q", "location", "type", "minPrice", "maxPrice", "sanitaryScore"].filter((k) =>
    searchParams.get(k)
  ).length;

  useEffect(() => setOpen(false), [key]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const params = new URLSearchParams();
    for (const name of ["q", "location", "type", "minPrice", "maxPrice", "sanitaryScore"]) {
      const value = (formData.get(name) as string)?.trim();
      if (value) params.set(name, value);
    }
    for (const name of ["sort", "view"]) {
      const value = searchParams.get(name);
      if (value) params.set(name, value);
    }
    setOpen(false);
    router.push(`/search?${params.toString()}`);
  };

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="lg:hidden flex w-full items-center justify-center gap-2 rounded-full border border-gray-300 bg-white py-3 text-sm font-semibold text-ink"
      >
        <SlidersHorizontal className="h-4 w-4" />
        Filtres{activeCount > 0 ? ` (${activeCount})` : ""}
      </button>

      {/* key : les champs se réinitialisent quand l'URL change */}
      <form
        key={key}
        onSubmit={handleSubmit}
        className={`${open ? "block" : "hidden"} lg:block mt-3 lg:mt-0 space-y-4 rounded-2xl border border-zinc-200 bg-white p-5`}
      >
        <div>
          <label htmlFor="f-q" className={labelClass}>Mot-clé</label>
          <Input id="f-q" name="q" defaultValue={searchParams.get("q") || ""} placeholder="Ville, titre…" className="h-11 text-base sm:text-sm" />
        </div>
        <div>
          <label htmlFor="f-location" className={labelClass}>Localité</label>
          <Input id="f-location" name="location" defaultValue={searchParams.get("location") || ""} placeholder="Ex : Cotonou" className="h-11 text-base sm:text-sm" />
        </div>
        <div>
          <label htmlFor="f-type" className={labelClass}>Type de bien</label>
          <select id="f-type" name="type" defaultValue={searchParams.get("type") || ""} className={selectClass}>
            <option value="">Tous</option>
            {Object.entries(PROPERTY_TYPES).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>
        <fieldset>
          <legend className={labelClass}>Loyer mensuel (FCFA)</legend>
          <div className="flex gap-2">
            <Input name="minPrice" type="number" min={0} inputMode="numeric" aria-label="Loyer minimum" defaultValue={searchParams.get("minPrice") || ""} placeholder="Min" className="h-11 text-base sm:text-sm" />
            <Input name="maxPrice" type="number" min={0} inputMode="numeric" aria-label="Loyer maximum" defaultValue={searchParams.get("maxPrice") || ""} placeholder="Max" className="h-11 text-base sm:text-sm" />
          </div>
        </fieldset>
        <div>
          <label htmlFor="f-score" className={labelClass}>Note sanitaire minimale</label>
          <select id="f-score" name="sanitaryScore" defaultValue={searchParams.get("sanitaryScore") || ""} className={selectClass}>
            <option value="">Toutes</option>
            <option value="5">5 sur 5</option>
            <option value="4">4 et plus</option>
            <option value="3">3 et plus</option>
          </select>
        </div>
        <Button type="submit" className="w-full">Voir les résultats</Button>
        {activeCount > 0 && (
          <Button type="button" variant="ghost" className="w-full" onClick={() => router.push("/search")}>
            Tout effacer
          </Button>
        )}
      </form>
    </div>
  );
}
