/** Lien WhatsApp seulement si le numéro porte un indicatif (+ ou 00) : sinon le lien serait faux. */
export function whatsAppLink(phone: string | null | undefined, text: string): string | null {
  const raw = (phone || "").replace(/[^\d+]/g, "");
  if (!/^(\+|00)\d{8,15}$/.test(raw)) return null;
  return `https://wa.me/${raw.replace(/^(\+|00)/, "")}?text=${encodeURIComponent(text)}`;
}

/** « il y a 5 min », « hier », puis la date. */
export function timeAgo(date: Date | string, now = Date.now()): string {
  const d = new Date(date);
  const min = Math.floor((now - d.getTime()) / 60000);
  if (min < 1) return "à l’instant";
  if (min < 60) return `il y a ${min} min`;
  if (min < 24 * 60) return `il y a ${Math.floor(min / 60)} h`;
  if (min < 48 * 60) return "hier";
  if (min < 7 * 24 * 60) return `il y a ${Math.floor(min / 1440)} jours`;
  return d.toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" });
}
