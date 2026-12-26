"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { PlaceSearch } from "./PlaceSearch";
import { CONTACT_EMAIL } from "@/lib/contact";
import { EcoToggle } from "./Eco";
import { cityOf, cityPath } from "@/lib/seo";
import { PROPERTY_TYPES } from "@/lib/propertyLabels";

export function Footer() {
  const pathname = usePathname();
  const [towns, setTowns] = useState<string[]>([]);
  useEffect(() => {
    fetch("/api/locations?top=1")
      .then((r) => r.json())
      .then((d) => Array.isArray(d) && setTowns(d))
      .catch(() => {});
  }, []);
  if (pathname.startsWith("/admin")) return null;

  const column = (title: string, links: [string, string][]) => (
    <div>
      <h3 className="mb-3 text-sm text-white/70">{title}</h3>
      <ul className="space-y-1 font-semibold">
        {links.map(([label, href]) => <li key={href}><Link href={href} className="inline-block py-1 hover:underline">{label}</Link></li>)}
      </ul>
    </div>
  );

  return (
    <footer className="relative overflow-hidden bg-ink text-white">
      {/* Cercles de distance autour d'un lieu : le principe de CentralLoc, en décor. */}
      <svg aria-hidden viewBox="0 0 600 600" fill="none" stroke="currentColor" strokeWidth="1.5" className="pointer-events-none absolute -right-72 -top-72 h-[36rem] w-[36rem] text-white/15 lg:-right-24 lg:-top-48 lg:h-[46rem] lg:w-[46rem]">
        <circle cx="300" cy="300" r="70" /><circle cx="300" cy="300" r="150" /><circle cx="300" cy="300" r="230" /><circle cx="300" cy="300" r="298" /><circle cx="300" cy="300" r="10" className="fill-brand" stroke="none" />
      </svg>
      <div className="relative mx-auto max-w-7xl px-4 pb-8 pt-14 sm:px-6 lg:px-8 lg:pt-20">
        <p className="text-sm text-white/70">Une question ? Écrivez-nous</p>
        <a href={`mailto:${CONTACT_EMAIL}`} className="mt-2 flex items-center gap-3 text-[clamp(1.2rem,6.8vw,5.25rem)] font-extrabold leading-tight tracking-[-0.045em] hover:underline">
          <span className="min-w-0">{CONTACT_EMAIL}</span><ArrowUpRight className="h-[0.8em] w-[0.8em] flex-shrink-0" aria-hidden />
        </a>
        <div className="mt-10 grid grid-cols-2 gap-x-6 gap-y-8 border-t border-white/25 pt-8 lg:grid-cols-4">
          {column("Chercher", [["Explorer", "/search"], ["Ma journée", "/nearby"], ["Favoris", "/favoris"]])}
          {column("Types de biens", Object.entries(PROPERTY_TYPES).map(([v, l]) => [l, `/search?type=${v}`]))}
          {towns.length > 0 && column("Localités", Array.from(new Set(towns.map(cityOf))).map((t) => [`Louer à ${t}`, cityPath(t)]))}
          <div>
            {column("CentralLoc", [["À propos", "/about"], ["Proposer un bien", "/proposer"]])}
            <p className="mt-3 text-sm text-white/70">Abidjan, Côte d’Ivoire</p>
          </div>
        </div>
        <div className="mt-10 max-w-xl text-ink"><PlaceSearch /></div>
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/25 pt-5 text-xs text-white/70">
          <p>&copy; {new Date().getFullYear()} CentralLoc. Tous droits réservés.</p>
          <nav aria-label="Textes légaux" className="flex flex-wrap gap-x-5">
            {[["Confidentialité", "/confidentialite"], ["Mentions légales", "/mentions-legales"], ["Conditions d’utilisation", "/conditions"]].map(([label, href]) => (
              <Link key={href} href={href} className="inline-flex min-h-11 items-center hover:underline">{label}</Link>
            ))}
          </nav>
          <EcoToggle />
        </div>
      </div>
    </footer>
  );
}
