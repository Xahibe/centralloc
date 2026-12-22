import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

// Recherche d'un lieu (école, marché, quartier) via Nominatim, le service d'OpenStreetMap.
// Sa règle d'usage impose : envoi sur action de l'utilisateur, 1 requête par seconde, cache.
const cache = new Map<string, { lat: number; lng: number; label: string } | null>();
let lastCall = 0;

export async function GET(request: NextRequest) {
  const q = new URL(request.url).searchParams.get("q")?.trim().slice(0, 120) || "";
  if (q.length < 3) return NextResponse.json({ error: "Lieu trop court" }, { status: 400 });
  const key = q.toLowerCase();

  if (!cache.has(key)) {
    const wait = lastCall + 1100 - Date.now();
    lastCall = Date.now() + Math.max(0, wait);
    if (wait > 5000) return NextResponse.json({ error: "Service occupé" }, { status: 429 });
    if (wait > 0) await new Promise((r) => setTimeout(r, wait));
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=bj,tg,ci&q=${encodeURIComponent(q)}`,
        { headers: { "User-Agent": "CentralLoc/1.0 (https://centralloc.site)", "Accept-Language": "fr" } }
      );
      if (!res.ok) throw new Error(String(res.status));
      const [hit] = await res.json();
      if (cache.size > 500) cache.clear();
      cache.set(key, hit ? { lat: Number(hit.lat), lng: Number(hit.lon), label: hit.display_name } : null);
    } catch (error) {
      console.error("Géocodage :", error);
      return NextResponse.json({ error: "Service indisponible" }, { status: 502 });
    }
  }

  const found = cache.get(key);
  if (!found) return NextResponse.json({ error: "Lieu introuvable" }, { status: 404 });
  return NextResponse.json(found);
}
