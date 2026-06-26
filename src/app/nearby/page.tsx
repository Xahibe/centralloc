"use client";

import { useState, useEffect } from "react";
import { PropertyCard } from "@/components/PropertyCard";
import { PropertyCardSkeleton } from "@/components/LoadingSkeleton";
import { MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NearbyPage() {
  const [properties, setProperties] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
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

 const getLocation = () => {
  if (!navigator.geolocation) {
    setError("La géolocalisation n'est pas supportée.");
    return;
  }
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const newCoords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      setCoords(newCoords);
      fetchNearby(newCoords.lat, newCoords.lng, radius);
    },
    (err) => {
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
    }
  );
};

  return (
    <main className="min-h-screen bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Biens autour de vous</h1>
        <div className="flex flex-wrap items-center gap-4 mb-8">
          <Button onClick={getLocation} disabled={loading}>
            <MapPin className="w-4 h-4 mr-2" />
            {coords ? "Actualiser ma position" : "Utiliser ma position"}
          </Button>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            Rayon :
            {[1000, 5000, 10000, 20000].map((r) => (
              <button
                key={r}
                onClick={() => {
                  setRadius(r);
                  if (coords) fetchNearby(coords.lat, coords.lng, r);
                }}
                className={`px-3 py-1 rounded-full border ${
                  radius === r ? "bg-airbnb text-white border-airbnb" : "bg-white border-gray-300"
                }`}
              >
                {r >= 1000 ? `${r / 1000} km` : `${r} m`}
              </button>
            ))}
          </div>
        </div>

        {error && <p className="text-red-500 text-sm mb-4">{error}</p>}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => <PropertyCardSkeleton key={i} />)}
          </div>
        ) : properties.length > 0 ? (
          <>
            <p className="text-gray-600 text-sm mb-4">{properties.length} bien(s) dans un rayon de {radius / 1000} km</p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {properties.map((p) => <PropertyCard key={p.id} property={p} />)}
            </div>
          </>
        ) : (
          !error && coords && <p className="text-gray-500 text-center py-12">Aucun bien trouvé.</p>
        )}
      </div>
    </main>
  );
}