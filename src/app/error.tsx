"use client";

import { LostSearch } from "@/components/LostSearch";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <LostSearch title="La page n’a pas pu s’afficher" text="Le problème vient de notre côté. Réessayez, ou repartez d’un lieu que vous connaissez.">
      <button onClick={reset} className="mb-6 rounded-full bg-brand px-6 py-3 font-semibold text-white hover:bg-brand-dark">Réessayer</button>
    </LostSearch>
  );
}
