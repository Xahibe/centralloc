/**
 * Version légère : choisie toute seule selon le téléphone, ou par le visiteur (cookie « eco »).
 * Signaux : économie de données, réseau lent, 2 Go de mémoire ou moins.
 * Safari et Firefox ne les donnent pas : ils reçoivent la version normale, déjà sobre, et le bouton du pied de page.
 */
export function liteFromHeaders(choice: string | undefined, get: (name: string) => string | null): boolean {
  if (choice === "1") return true;
  if (choice === "0") return false;
  const memory = Number(get("sec-ch-device-memory") || get("device-memory") || 8);
  return get("save-data") === "on" || /2g|3g/.test(get("ect") || "") || memory <= 2;
}

/** Même règle, exécutée avant l'affichage : utile dès la première visite, quand le serveur ne sait encore rien. */
export const LITE_SCRIPT = `(function(){try{var c=document.cookie.match(/(?:^|; )eco=([01])/),n=navigator.connection||{},l=c?c[1]==="1":(n.saveData===true||/2g|3g/.test(n.effectiveType||"")||(navigator.deviceMemory||8)<=2),h=document.documentElement;l?h.setAttribute("data-lite",""):h.removeAttribute("data-lite")}catch(e){}})()`;

export const isLite = () => typeof document !== "undefined" && document.documentElement.hasAttribute("data-lite");
