"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Search, X } from "lucide-react";
import { PROPERTY_TYPES } from "@/lib/propertyLabels";

const BUDGETS = ["25000", "50000", "100000", "150000", "250000", "500000", "1000000"];
const FILTERS = ["q", "location", "type", "minPrice", "maxPrice", "sanitaryScore"];
const money = (v: string) => `${Number(v).toLocaleString("fr-FR")} F`;

/** Toute la recherche dans un seul bloc : texte, listes, catégories. Chaque choix s'applique aussitôt. */
export function SearchPanel({ withScore }: { withScore: boolean }) {
  const router = useRouter();
  const params = useSearchParams();
  const active = FILTERS.some((k) => params.get(k));

  const set = (changes: Record<string, string>) => {
    const next = new URLSearchParams(params.toString());
    next.delete("page");
    for (const [k, v] of Object.entries(changes)) v ? next.set(k, v) : next.delete(k);
    router.push(`/search?${next.toString()}`, { scroll: false });
  };
  const clear = () => {
    const next = new URLSearchParams();
    for (const k of ["sort", "view"]) if (params.get(k)) next.set(k, params.get(k)!);
    router.push(`/search?${next.toString()}`, { scroll: false });
  };
  const select = (key: string, label: string, options: [string, string][]) => {
    const value = params.get(key) || "";
    if (value && !options.some(([v]) => v === value)) options = [[value, /^\d+$/.test(value) ? money(value) : value], ...options];
    return (
      <label className="block min-w-0 sm:w-48">
        <span className="mb-1.5 block text-xs font-semibold text-muted">{label}</span>
        <select value={value} onChange={(e) => set({ [key]: e.target.value })} className="h-12 w-full rounded-xl border border-zinc-300 bg-white px-3 text-base text-ink outline-none focus:border-brand sm:text-sm">
          <option value="">Indifférent</option>
          {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </label>
    );
  };
  const type = params.get("type") || "";
  const location = params.get("location");

  return (
    <div className="rounded-3xl bg-surface p-4 sm:p-6">
      <form
        key={params.get("q") || ""}
        onSubmit={(e) => {
          e.preventDefault();
          set({ q: String(new FormData(e.currentTarget).get("q") || "").trim() });
        }}
        className="flex gap-2"
      >
        <div className="flex h-14 min-w-0 flex-1 items-center gap-3 rounded-xl border border-zinc-300 bg-white px-4 focus-within:border-brand sm:h-16">
          <Search className="h-5 w-5 flex-shrink-0 text-muted" aria-hidden />
          <input name="q" defaultValue={params.get("q") || ""} aria-label="Ville, quartier ou mot-clé" placeholder="Ville, quartier, mot-clé" className="min-w-0 flex-1 bg-transparent text-base text-ink outline-none sm:text-lg" />
        </div>
        <button type="submit" aria-label="Rechercher" className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-xl bg-brand text-white hover:bg-brand-dark sm:h-16 sm:w-16">
          <ArrowRight className="h-6 w-6" />
        </button>
      </form>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:flex sm:flex-wrap">
        {select("minPrice", "Prix à partir de", BUDGETS.map((b) => [b, money(b)]))}
        {select("maxPrice", "Prix jusqu’à", BUDGETS.map((b) => [b, money(b)]))}
        {withScore && <div className="col-span-2 sm:col-span-1">{select("sanitaryScore", "Note sanitaire", [["3", "3 et plus"], ["4", "4 et plus"], ["5", "5 sur 5"]])}</div>}
      </div>
      <p className="mt-2 text-xs text-muted">Prix au mois, ou à la nuit pour les séjours.</p>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-300 pt-4">
        <div role="group" aria-label="Type de bien" className="-mx-4 flex max-w-[calc(100%+2rem)] gap-1 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:max-w-full sm:px-0">
          {[["", "Tous"], ...Object.entries(PROPERTY_TYPES)].map(([v, l]) => (
            <button key={v} type="button" aria-pressed={type === v} onClick={() => set({ type: v })} className={`h-11 flex-shrink-0 rounded-full px-4 text-sm font-semibold ${type === v ? "bg-ink text-white" : "text-ink hover:bg-white"}`}>{l}</button>
          ))}
        </div>
        {(active || location) && (
          <div className="flex flex-wrap items-center gap-2">
            {location && (
              <button type="button" onClick={() => set({ location: "" })} className="inline-flex h-11 items-center gap-1.5 rounded-full bg-[#FFEDD5] px-4 text-sm font-semibold text-ink">{location} <X className="h-4 w-4" aria-label="Retirer" /></button>
            )}
            <button type="button" onClick={clear} className="inline-flex h-11 items-center gap-1.5 px-2 text-sm font-semibold text-brand"><X className="h-4 w-4" aria-hidden /> Effacer</button>
          </div>
        )}
      </div>
    </div>
  );
}
