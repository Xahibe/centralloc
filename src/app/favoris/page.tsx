"use client";
import { useState, useEffect } from "react";
import { PropertyCard } from "@/components/PropertyCard";
import { getFavorites } from "@/lib/favorites";
import { PropertyCardSkeleton } from "@/components/LoadingSkeleton";

export default function FavoritesPage() {
  const [ids, setIds] = useState<string[]>([]);
  const [properties, setProperties] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setIds(getFavorites());
  }, []);

  useEffect(() => {
    if (ids.length === 0) {
      setProperties([]);
      setLoading(false);
      return;
    }
    fetch(`/api/properties?ids=${ids.join(",")}`)
      .then((res) => res.json())
      .then((data) => setProperties(data.properties || []))
      .finally(() => setLoading(false));
  }, [ids]);

  return (
    <main className="min-h-screen bg-white">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6">Mes favoris</h1>
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => (
              <PropertyCardSkeleton key={i} />
            ))}
          </div>
        ) : properties.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {properties.map((p: any) => (
              <PropertyCard key={p.id} property={p} />
            ))}
          </div>
        ) : (
          <p className="text-gray-500 text-center py-12">
            Aucun favori pour le moment.
          </p>
        )}
      </div>
    </main>
  );
}