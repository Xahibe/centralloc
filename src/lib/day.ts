/** « Ma journée » : les lieux du visiteur, gardés sur son appareil uniquement. */
export interface DayPlace { name: string; lat: number; lng: number }
const KEY = "centralloc_journee";

export function getDay(): DayPlace[] {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(data) ? data.filter((p) => p && typeof p.name === "string" && Number.isFinite(p.lat) && Number.isFinite(p.lng)).slice(0, 3) : [];
  } catch {
    return [];
  }
}

export function saveDay(places: DayPlace[]) {
  try {
    if (places.length) localStorage.setItem(KEY, JSON.stringify(places.slice(0, 3)));
    else localStorage.removeItem(KEY);
  } catch {}
}
