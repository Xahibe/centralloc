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