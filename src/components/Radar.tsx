"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { formatDistance, haversine } from "@/lib/geo";
import { formatPrice } from "@/lib/utils";
import type { DayPlace } from "@/lib/day";

interface Item { id: string; title: string; latitude: number; longitude: number; pricePerMonth: number }

/**
 * Le quartier vu depuis le premier lieu : chaque bien est posé à sa vraie direction
 * et à sa vraie distance (nord en haut). Changer le rayon rapproche ou éloigne tout.
 */
export function Radar({ places, items, radius, busy }: { places: DayPlace[]; items: Item[]; radius: number; busy: boolean }) {
  const [picked, setPicked] = useState<string | null>(null);
  const center = places[0];
  const first = items[0]?.id ?? null;
  useEffect(() => setPicked(first), [first]);

  // Position en % du carré ; hors du rayon, le point est ramené sur le bord.
  const at = (lat: number, lng: number) => {
    const x = (lng - center.lng) * 111320 * Math.cos((center.lat * Math.PI) / 180);
    const y = (lat - center.lat) * 110540;
    const far = Math.hypot(x, y) / radius;
    const k = 44 / radius / Math.max(1, far);
    return { left: `${50 + x * k}%`, top: `${50 - y * k}%`, out: far > 1 };
  };
  const chosen = items.find((i) => i.id === picked);
  const move = "absolute -translate-x-1/2 -translate-y-1/2 transition-[left,top] duration-500 ease-out motion-reduce:transition-none";

  return (
    <div className="mx-auto w-full max-w-[27rem]">
      <div className={`relative aspect-square ${busy ? "radar-busy" : ""}`}>
        <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" className="absolute inset-0 h-full w-full text-white" aria-hidden>
          <circle className="ring-in" cx="50" cy="50" r="14.67" strokeWidth="0.3" opacity="0.6" />
          <circle className="ring-in" cx="50" cy="50" r="29.33" strokeWidth="0.3" opacity="0.45" style={{ animationDelay: "80ms" }} />
          <circle className="ring-in" cx="50" cy="50" r="44" strokeWidth="0.3" opacity="0.6" style={{ animationDelay: "160ms" }} />
          <circle className="radar-wave" cx="50" cy="50" r="44" strokeWidth="0.6" />
          {center && chosen && (() => {
            const p = at(chosen.latitude, chosen.longitude);
            return <line key={chosen.id} className="line-in" x1="50" y1="50" x2={parseFloat(p.left)} y2={parseFloat(p.top)} pathLength={1} stroke="#FFEDD5" strokeWidth="0.5" />;
          })()}
        </svg>
        {center && [1 / 3, 2 / 3, 1].map((f) => (
          <span key={f} className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 bg-ink px-1.5 text-[11px] font-semibold text-white/80" style={{ top: `${50 + 44 * f}%` }}>{formatDistance(radius * f)}</span>
        ))}

        {/* Les lieux portent le numéro de la liste : leur nom complet recouvrirait les biens. */}
        <span className="pointer-events-none absolute left-1/2 top-1/2 flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-brand text-xs font-bold ring-2 ring-white">{center ? <><span className="sr-only">{center.name}, lieu </span>1</> : null}</span>

        {center && places.slice(1).map((p, n) => {
          const { left, top, out } = at(p.lat, p.lng);
          return (
            <span key={p.name} className={`${move} pointer-events-none flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ring-2 ring-white ${out ? "bg-ink" : "bg-brand"}`} style={{ left, top }}>
              <span className="sr-only">{p.name}, lieu </span>{n + 2}
            </span>
          );
        })}

        {center && items.slice(0, 40).map((i) => {
          const { left, top } = at(i.latitude, i.longitude);
          const on = i.id === picked;
          return (
            <button key={i.id} type="button" aria-pressed={on} aria-label={`${i.title}, ${formatPrice(i.pricePerMonth)} par mois`} onClick={() => setPicked(i.id)} onMouseEnter={() => setPicked(i.id)} className={`${move} dot-in flex h-10 w-10 items-center justify-center rounded-full ${on ? "z-10" : ""}`} style={{ left, top }}>
              <span className={`rounded-full border-2 border-ink bg-[#FFEDD5] transition-[width,height] duration-200 motion-reduce:transition-none ${on ? "h-7 w-7" : "h-4 w-4"}`} />
            </button>
          );
        })}
      </div>

      <div className="mt-4 min-h-[4.75rem]" aria-live="polite">
        {chosen ? (
          <Link key={chosen.id} href={`/property/${chosen.id}`} className="pop-in flex items-center justify-between gap-4 rounded-2xl bg-white p-4 text-ink">
            <span className="min-w-0"><span className="block truncate font-bold">{chosen.title}</span><span className="text-sm text-muted">{formatPrice(chosen.pricePerMonth)} par mois</span></span>
            <span className="flex-shrink-0 text-xl font-extrabold tracking-tight">{formatDistance(haversine(center.lat, center.lng, chosen.latitude, chosen.longitude))}</span>
          </Link>
        ) : (
          <p className="text-center text-sm text-white/80">{busy ? "Recherche autour de vos lieux…" : center ? "Aucun bien à montrer dans ce rayon." : "Ajoutez un lieu : les biens apparaîtront autour, à leur vraie distance."}</p>
        )}
      </div>
    </div>
  );
}
