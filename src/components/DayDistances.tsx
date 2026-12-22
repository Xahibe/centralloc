"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { haversine, formatDistance } from "@/lib/geo";
import { getDay, type DayPlace } from "@/lib/day";

/** Sur la fiche : distance du bien aux lieux du visiteur. */
export function DayDistances({ latitude, longitude }: { latitude: number; longitude: number }) {
  const [day, setDay] = useState<DayPlace[]>([]);
  useEffect(() => setDay(getDay()), []);
  return (
    <section className="rounded-2xl bg-ink p-5 text-white sm:p-6">
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="text-2xl font-extrabold tracking-tight">Ma journée</h2>
        <Link href="/nearby" className="flex-shrink-0 text-sm font-semibold underline underline-offset-4">{day.length ? "Modifier" : "Ajouter mes lieux"}</Link>
      </div>
      {day.length ? (
        <ul className="mt-3">
          {day.map((d) => (
            <li key={d.name} className="flex items-baseline justify-between gap-4 border-t border-white/25 py-3">
              <span className="min-w-0 break-words">{d.name}</span>
              <strong className="flex-shrink-0 text-2xl font-extrabold tracking-tight">{formatDistance(haversine(d.lat, d.lng, latitude, longitude))}</strong>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-white/80">Ajoutez votre école, votre bureau ou un marché pour voir la distance depuis ce bien.</p>
      )}
      {day.length > 0 && <p className="mt-1 text-xs text-white/70">À vol d’oiseau. Vos lieux restent sur cet appareil.</p>}
    </section>
  );
}
