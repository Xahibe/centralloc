"use client";

import { useEffect, useMemo, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { PropertyCard } from "@/components/PropertyCard";
import { PropertyCardSkeleton } from "@/components/LoadingSkeleton";
import { AlertCircle, ArrowRight, LocateFixed, SearchX, X } from "lucide-react";
import { Radar } from "@/components/Radar";
import { StateMessage } from "@/components/StateMessage";
import { haversine, formatDistance } from "@/lib/geo";
import { getDay, saveDay, type DayPlace } from "@/lib/day";

const MAX = 3;
const cache = new Map<string, DayPlace>();

async function locate(name: string): Promise<DayPlace> {
  const hit = cache.get(name);
  if (hit) return hit;
  const res = await fetch(`/api/geocode?q=${encodeURIComponent(name)}`);
  if (!res.ok) throw new Error(res.status === 404 ? `« ${name} » est introuvable. Ajoutez la ville, par exemple « marché Dantokpa, Cotonou ».` : "La recherche de lieux est momentanément indisponible.");
  const { lat, lng } = await res.json();
  const place = { name, lat, lng };
  cache.set(name, place);
  return place;
}

export default function NearbyPage() {
  return (
    <Suspense>
      <Day />
    </Suspense>
  );
}

function Day() {
  const router = useRouter();
  const params = useSearchParams();
  const names = useMemo(() => Array.from(new Set(params.getAll("place").map((n) => n.trim()).filter(Boolean))).slice(0, MAX), [params]);
  const [places, setPlaces] = useState<DayPlace[]>([]);
  const [results, setResults] = useState<any[] | null>(null);
  const [radius, setRadius] = useState(5000);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [text, setText] = useState("");

  const go = (list: string[]) => router.push(`/nearby${list.length ? `?${list.map((n) => `place=${encodeURIComponent(n)}`).join("&")}` : ""}`);

  // Sans lieu dans l'adresse, on reprend ceux gardés sur l'appareil.
  useEffect(() => {
    if (names.length) return;
    const saved = getDay();
    setPlaces([]);
    setResults(null);
    if (saved.length) {
      saved.forEach((p) => cache.set(p.name, p));
      router.replace(`/nearby?${saved.map((p) => `place=${encodeURIComponent(p.name)}`).join("&")}`);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [names]);

  useEffect(() => {
    if (!names.length) return;
    let stop = false;
    (async () => {
      setLoading(true);
      setError("");
      try {
        const found: DayPlace[] = [];
        for (const n of names) found.push(await locate(n)); // un par un : règle d'usage de Nominatim
        if (stop) return;
        setPlaces(found);
        saveDay(found);
        const res = await fetch(`/api/properties/nearby?lat=${found[0].lat}&lng=${found[0].lng}&radius=${radius}`);
        if (!res.ok) throw new Error("Les biens ne se chargent pas. Réessayez dans quelques instants.");
        const data: any[] = await res.json();
        const total = (p: any) => found.reduce((t, d) => t + haversine(d.lat, d.lng, p.latitude, p.longitude), 0);
        if (!stop) setResults(data.sort((a, b) => total(a) - total(b)));
      } catch (e: any) {
        if (!stop) { setResults(null); setError(e.message); }
      } finally {
        if (!stop) setLoading(false);
      }
    })();
    return () => { stop = true; };
  }, [names, radius]);

  const usePosition = () => {
    setError("");
    if (!navigator.geolocation) return setError("Votre navigateur ne donne pas la position.");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        cache.set("Ma position", { name: "Ma position", lat: pos.coords.latitude, lng: pos.coords.longitude });
        go([...names.filter((n) => n !== "Ma position"), "Ma position"].slice(-MAX));
      },
      (e) => setError(e.code === e.PERMISSION_DENIED ? "La position est refusée. Autorisez-la dans votre navigateur ou tapez un lieu." : "Position indisponible. Tapez plutôt un lieu."),
      { timeout: 15000 }
    );
  };

  return (
    <main className="min-h-[60vh]">
      <section className="bg-ink text-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-2 lg:items-center lg:gap-16 lg:px-8 lg:py-14">
          <div className="min-w-0">
            <h1 className="text-[clamp(3rem,13vw,7rem)] font-extrabold leading-[0.95] tracking-[-0.045em]">Ma journée</h1>
            <p className="mt-4 max-w-md text-base text-white/80 sm:text-lg">Indiquez jusqu’à trois lieux où vous allez souvent. Les biens les plus proches de l’ensemble passent en premier.</p>
            <ol className="mt-8 border-t-2 border-white">
              {Array.from({ length: MAX }).map((_, i) => {
                const name = names[i];
                return (
                  <li key={i} className="flex min-h-16 items-center gap-4 border-b border-white/30 py-2">
                    <span className="w-7 flex-shrink-0 text-sm font-bold text-[#FFEDD5]">0{i + 1}</span>
                    {name ? (
                      <>
                        <span className="min-w-0 flex-1 break-words text-xl font-bold sm:text-2xl">{name}</span>
                        <button type="button" aria-label={`Retirer ${name}`} onClick={() => { const rest = names.filter((n) => n !== name); if (!rest.length) saveDay([]); go(rest); }} className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full hover:bg-white/15"><X className="h-5 w-5" /></button>
                      </>
                    ) : i === names.length ? (
                      <form onSubmit={(e) => { e.preventDefault(); const n = text.trim(); if (n.length < 3) return; setText(""); go([...names, n]); }} className="flex min-w-0 flex-1 items-center gap-3">
                        <input value={text} onChange={(e) => setText(e.target.value)} aria-label={`Lieu ${i + 1}`} placeholder={["Mon école, Cotonou", "Mon bureau", "Le marché"][i]} className="min-w-0 flex-1 bg-transparent text-xl font-bold outline-none placeholder:text-white/50 sm:text-2xl" />
                        <button type="submit" aria-label="Ajouter ce lieu" className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-brand hover:bg-brand-dark"><ArrowRight className="h-5 w-5" /></button>
                      </form>
                    ) : (
                      <span className="text-xl font-bold text-white/50 sm:text-2xl">{["", "Un deuxième lieu", "Un troisième lieu"][i]}</span>
                    )}
                  </li>
                );
              })}
            </ol>
            {!names.includes("Ma position") && (
              <button type="button" onClick={usePosition} className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold underline underline-offset-4"><LocateFixed className="h-4 w-4" /> Partir de ma position</button>
            )}
          </div>
          <div className="min-w-0">
            <Radar places={names.length ? places : []} items={error || !results ? [] : results} radius={radius} busy={loading} />
            {names.length > 0 && (
              <div role="group" aria-label="Rayon autour du premier lieu" className="mx-auto mt-4 flex w-fit gap-1 rounded-full bg-white/10 p-1">
                {[1000, 5000, 10000, 20000].map((r) => (
                  <button key={r} type="button" aria-pressed={radius === r} onClick={() => setRadius(r)} className={`h-11 rounded-full px-3 text-sm font-semibold transition-colors sm:px-4 ${radius === r ? "bg-white text-ink" : "text-white"}`}>{r / 1000} km</button>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {names.length > 0 && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-muted" aria-live="polite">
              {loading ? "Recherche en cours…" : results ? <><strong className="text-ink">{results.length}</strong> bien{results.length > 1 ? "s" : ""} à moins de {radius / 1000} km de « {names[0]} ». Distances à vol d’oiseau.</> : null}
            </p>
          </div>
        )}
        {error ? (
          <StateMessage icon={AlertCircle} title="Recherche impossible" text={error} />
        ) : loading && !results ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">{[...Array(3)].map((_, i) => <PropertyCardSkeleton key={i} />)}</div>
        ) : results && results.length > 0 ? (
          <div className="stagger grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((p) => (
              <div key={p.id} className="flex flex-col">
                <PropertyCard property={{ ...p, distance: undefined }} />
                <ul className="mt-2 space-y-1 px-1 text-sm">
                  {places.map((d) => (
                    <li key={d.name} className="flex justify-between gap-3"><span className="min-w-0 truncate text-muted">{d.name}</span><strong className="flex-shrink-0 text-ink">{formatDistance(haversine(d.lat, d.lng, p.latitude, p.longitude))}</strong></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        ) : results ? (
          <StateMessage icon={SearchX} title={`Aucun bien à moins de ${radius / 1000} km`} text="Essayez un rayon plus large ou un autre premier lieu." />
        ) : null}
      </div>
    </main>
  );
}
