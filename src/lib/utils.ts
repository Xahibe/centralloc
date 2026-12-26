import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(amount: number, currency = "XOF") {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  })
    .format(amount)
    .replace(/\u202f/g, "\u00a0"); // espace fine absente de la police
}

/**
 * Calcule un score sanitaire pondéré en fonction de la fraîcheur du dernier contrôle.
 */
export function calculateWeightedSanitaryScore(
  score: number,
  controlDate: Date | null
): number {
  if (!controlDate) return score;
  const now = new Date();
  const monthsSinceControl =
    (now.getFullYear() - controlDate.getFullYear()) * 12 +
    (now.getMonth() - controlDate.getMonth());
  const freshness = Math.max(0, 12 - monthsSinceControl) / 12;
  return score * (1 + freshness);
}
/** Prix à afficher : au mois s'il existe, sinon à la nuit (appart'hôtels). */
export function priceOf(p: { pricePerMonth?: number | null; pricePerNight?: number | null }) {
  if (p.pricePerMonth) return { amount: p.pricePerMonth, unit: "mois", label: formatPrice(p.pricePerMonth) };
  if (p.pricePerNight) return { amount: p.pricePerNight, unit: "nuit", label: formatPrice(p.pricePerNight) };
  return { amount: 0, unit: "", label: "Prix sur demande" };
}


/** Nom montré en public : prénom et initiale (« Awa K. »). */
export function publicName(name: string) {
  const [first, ...rest] = name.trim().split(/\s+/);
  const last = rest[rest.length - 1];
  return last ? `${first} ${last[0].toUpperCase()}.` : first;
}
