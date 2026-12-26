/**
 * Budget du visiteur : comparé au loyer mensuel, ou au tarif à la nuit pour les biens
 * loués seulement à la nuit.
 */
export function priceWhere(min?: string | null, max?: string | null) {
  const range: { gte?: number; lte?: number } = {};
  const lo = parseFloat(min || ""), hi = parseFloat(max || "");
  if (Number.isFinite(lo)) range.gte = lo;
  if (Number.isFinite(hi)) range.lte = hi;
  if (range.gte === undefined && range.lte === undefined) return {};
  return { AND: [{ OR: [{ pricePerMonth: range }, { pricePerMonth: null, pricePerNight: range }] }] };
}

/** Une note ne compte que si un contrôle daté a eu lieu : la base met 3 par défaut. */
export function scoreWhere(value?: string | null) {
  const score = parseInt(value || "");
  return Number.isFinite(score) ? { sanitaryScore: { gte: score }, sanitaryControlDate: { not: null } } : {};
}
