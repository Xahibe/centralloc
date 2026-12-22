"use client";
import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Heart, WifiOff } from "lucide-react";
import { PropertyCard } from "@/components/PropertyCard";
import { getFavorites } from "@/lib/favorites";
import { PropertyCardSkeleton } from "@/components/LoadingSkeleton";
import { StateMessage } from "@/components/StateMessage";
import { Compare } from "@/components/Compare";

export default function FavoritesPage() {
  const [properties, setProperties] = useState<any[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  const load = useCallback(async () => {
    const ids = getFavorites();
    if (ids.length === 0) {
      setProperties([]);
      setStatus("ready");
      return;
    }
    try {
      const res = await fetch(`/api/properties?ids=${ids.join(",")}`);
      if (!res.ok) throw new Error();
      const data = await res.json();
      setProperties(data.properties || []);
      setStatus("ready");
    } catch {
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    load();
    // Retirer un favori depuis une carte met la liste à jour tout de suite.
    const sync = () => {
      const ids = getFavorites();
      setProperties((prev) => prev.filter((p) => ids.includes(p.id)));
    };
    window.addEventListener("favorites-changed", sync);
    return () => window.removeEventListener("favorites-changed", sync);
  }, [load]);

  return (
    <main className="min-h-[60vh]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-ink">Mes favoris</h1>
        <p className="mt-1 mb-6 text-sm text-muted">Enregistrés sur cet appareil, sans créer de compte.</p>
        {status === "loading" ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => <PropertyCardSkeleton key={i} />)}
          </div>
        ) : status === "error" ? (
          <StateMessage icon={WifiOff} title="Vos favoris ne se chargent pas" text="Ils restent enregistrés sur cet appareil.">
            <button onClick={() => { setStatus("loading"); load(); }} className="rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white">Réessayer</button>
          </StateMessage>
        ) : properties.length > 0 ? (
          <>
            {properties.length > 1 && <p className="mb-4 text-sm text-ink">Cochez 2 ou 3 biens pour les comparer côte à côte.</p>}
            {(() => {
              const items = properties.filter((p) => selected.includes(p.id));
              return items.length > 1 ? <Compare items={items} /> : null;
            })()}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {properties.map((p: any) => (
                <div key={p.id} className="flex flex-col">
                  <div className="flex-1">
                  <PropertyCard property={p} />
                  </div>
                  {properties.length > 1 && (
                    <label className="mt-1 flex min-h-11 items-center gap-2 text-sm font-medium text-ink">
                      <input
                        type="checkbox"
                        className="h-5 w-5 accent-[#C2410C]"
                        checked={selected.includes(p.id)}
                        disabled={!selected.includes(p.id) && properties.filter((x) => selected.includes(x.id)).length >= 3}
                        onChange={(e) => setSelected((s) => (e.target.checked ? [...s, p.id] : s.filter((id) => id !== p.id)))}
                      />
                      Comparer
                    </label>
                  )}
                </div>
              ))}
            </div>
          </>
        ) : (
          <StateMessage icon={Heart} title="Aucun favori pour le moment" text="Touchez le cœur d’une annonce pour la retrouver ici.">
            <Link href="/search" className="rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white">Explorer les biens</Link>
          </StateMessage>
        )}
      </div>
    </main>
  );
}
