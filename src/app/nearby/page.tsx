"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { PlaceSearch } from "@/components/PlaceSearch";
import { PropertyCard } from "@/components/PropertyCard";
import { PropertyCardSkeleton } from "@/components/LoadingSkeleton";
import { MapPin, AlertCircle, SearchX, Navigation } from "lucide-react";
import { StateMessage } from "@/components/StateMessage";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NearbyPage() {
  return (
    <Suspense>
      <Nearby />
    </Suspense>
  );
}

function Nearby() {
  const place = useSearchParams().get("place");
  const [placeLabel, setPlaceLabel] = useState("");
  const [properties, setProperties] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState("");
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [radius, setRadius] = useState(5000);

  const fetchNearby = async (lat: number, lng: number, rad: number) => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/properties/nearby?lat=${lat}&lng=${lng}&radius=${rad}`);
      if (!res.ok) throw new Error("Erreur réseau");
      const data = await res.json();
      setProperties(data);
    } catch (err) {
      setError("Impossible de charger les biens à proximité.");
    } finally {
      setLoading(false);
    }
  };

 useEffect(() => {
    if (!place) return;
    let cancelled = false;
    setError("");
    setLocating(true);
    fetch(`/api/geocode?q=${encodeURIComponent(place)}`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(res.status === 404 ? "Ce lieu est introuvable. Ajoutez la ville, par exemple « marché Dantokpa, Cotonou »." : "La recherche de lieux est momentanément indisponible.");
        if (cancelled) return;
        setPlaceLabel(data.label);
        setCoords({ lat: data.lat, lng: data.lng });
        fetchNearby(data.lat, data.lng, radius);
      })
      .catch((e) => !cancelled && setError(e.message))
      .finally(() => !cancelled && setLocating(false));
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [place]);

 const getLocation = () => {
  if (!navigator.geolocation) {
    setError("La géolocalisation n'est pas supportée.");
    return;
  }
  setError("");
  setPlaceLabel("");
  setLocating(true);
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      setLocating(false);
      const newCoords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      setCoords(newCoords);
      fetchNearby(newCoords.lat, newCoords.lng, radius);
    },
    (err) => {
      setLocating(false);
      switch (err.code) {
        case err.PERMISSION_DENIED:
          setError("Vous avez refusé la géolocalisation. Veuillez l'autoriser dans les paramètres de votre navigateur.");
          break;
        case err.POSITION_UNAVAILABLE:
          setError("Position indisponible. Vérifiez votre connexion ou votre module GPS.");
          break;
        case err.TIMEOUT:
          setError("Temps d'attente dépassé. Réessayez.");
          break;
        default:
          setError("Impossible d'obtenir votre position.");
      }
    },
    { timeout: 15000 }
  );
};

  return (
    <main className="min-h-screen bg-gray-50/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-ink">Biens autour d’un lieu</h1>
        <p className="mt-1 mb-5 text-sm text-muted">Partez d’un lieu de votre quotidien ou de votre position. Les distances sont à vol d’oiseau.</p>
        <div className="mb-4 max-w-xl"><PlaceSearch /></div>
        {placeLabel && <p className="mb-4 text-sm text-ink">Autour de : <strong>{placeLabel}</strong></p>}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-6">
          <Button onClick={getLocation} disabled={loading || locating} size="lg">
            <MapPin className="w-4 h-4 mr-2" />
            {locating ? "Localisation…" : coords ? "Actualiser ma position" : "Utiliser ma position"}
          </Button>
          <div className="flex items-center gap-2 overflow-x-auto text-sm text-muted" role="group" aria-label="Rayon de recherche">
            <span className="flex-shrink-0">Rayon</span>
            {[1000, 5000, 10000, 20000].map((r) => (
              <button
                key={r}
                aria-pressed={radius === r}
                onClick={() => {
                  setRadius(r);
                  if (coords) fetchNearby(coords.lat, coords.lng, r);
                }}
                className={`h-10 flex-shrink-0 px-4 rounded-full border ${radius === r ? "bg-brand text-white border-brand" : "bg-white border-gray-300 text-ink"}`}
              >
                {r / 1000} km
              </button>
            ))}
          </div>
        </div>

        {error ? (
          <StateMessage icon={AlertCircle} title="Recherche à proximité impossible" text={error}>
            <Link href="/search" className="rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white">Chercher par ville</Link>
          </StateMessage>
        ) : loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => <PropertyCardSkeleton key={i} />)}
          </div>
        ) : properties.length > 0 ? (
          <>
            <p className="text-muted text-sm mb-4" aria-live="polite">
              <strong className="text-ink">{properties.length}</strong> bien{properties.length > 1 ? "s" : ""} à moins de {radius / 1000} km
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {properties.map((p) => <PropertyCard key={p.id} property={p} />)}
            </div>
          </>
        ) : coords ? (
          <StateMessage icon={SearchX} title={`Aucun bien à moins de ${radius / 1000} km`} text="Essayez un rayon plus large." />
        ) : (
          <StateMessage icon={Navigation} title="Voyez ce qui est proche de vous" text="Touchez « Utiliser ma position » puis acceptez la demande de votre navigateur." />
        )}
      </div>
    </main>
  );
}
