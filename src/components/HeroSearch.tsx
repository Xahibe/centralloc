"use client";

import { useState } from "react";
import { PlaceSearch } from "./PlaceSearch";
import { SearchBar } from "./SearchBar";

/** Une seule barre visible à la fois : deux recherches empilées se faisaient concurrence. */
export function HeroSearch() {
  const [mode, setMode] = useState<"place" | "city">("place");
  const tab = (on: boolean) =>
    `flex-1 whitespace-nowrap rounded-full px-2 py-2.5 sm:px-4 text-sm font-semibold transition ${on ? "bg-white text-ink" : "text-white hover:bg-white/10"}`;
  return (
    <div className="min-w-0 rounded-3xl bg-[#4A2A1C] p-4 sm:p-6">
      <div className="mb-4 flex rounded-full bg-black/25 p-1">
        <button type="button" aria-pressed={mode === "place"} onClick={() => setMode("place")} className={tab(mode === "place")}>Autour d’un lieu</button>
        <button type="button" aria-pressed={mode === "city"} onClick={() => setMode("city")} className={tab(mode === "city")}>Par ville</button>
      </div>
      <div className="text-ink">{mode === "place" ? <PlaceSearch /> : <SearchBar />}</div>
      <p className="mt-3 text-sm text-orange-50/90">
        {mode === "place" ? "Par exemple : université de Lomé, marché Dantokpa." : "Par exemple : Cotonou, Lomé, Abidjan."}
      </p>
    </div>
  );
}
