"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "./Logo";
import { Mail, MapPin } from "lucide-react";
import { EcoToggle } from "./Eco";
import { PROPERTY_TYPES } from "@/lib/propertyLabels";

function LiveCounter() {
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    fetch("/api/properties?limit=1")
      .then((res) => res.json())
      .then((data) => setCount(typeof data.total === "number" ? data.total : null))
      .catch(() => setCount(null));
  }, []);

  if (count === null) return null;

  return (
    <p className="text-xs text-muted mt-1">
      {count} bien{count > 1 ? "s" : ""} disponible{count > 1 ? "s" : ""} en ce moment
    </p>
  );
}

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

  return (
    <footer className="bg-surface border-t border-zinc-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <div className="mb-8 flex flex-col gap-4 rounded-2xl bg-[#2A1208] p-5 sm:p-6 text-white sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-lg font-bold">Vous avez un bien à louer ?</p>
            <p className="text-sm text-orange-50/80">Agences et hôtels, présentez vos biens sur CentralLoc.</p>
          </div>
          <a href="mailto:contact@centraloc.com?subject=Proposer%20un%20bien%20sur%20CentralLoc" className="flex-shrink-0 rounded-full bg-brand px-6 py-3 text-center text-sm font-semibold hover:bg-brand-dark">Proposer un bien</a>
        </div>

        {towns.length > 0 && (
          <nav aria-label="Localités" className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
            <span className="font-semibold text-ink">Localités</span>
            {towns.map((t) => (
              <Link key={t} href={`/search?location=${encodeURIComponent(t)}`} className="py-1 text-muted hover:text-brand">{t}</Link>
            ))}
          </nav>
        )}

        <nav aria-label="Types de biens" className="mb-8 flex flex-wrap items-center gap-2 text-sm">
          {Object.entries(PROPERTY_TYPES).map(([value, label]) => (
            <Link key={value} href={`/search?type=${value}`} className="rounded-full border border-gray-300 bg-white px-4 py-2 text-ink hover:border-brand">{label}</Link>
          ))}
        </nav>

        {/* Rangée principale */}
        <div className="grid grid-cols-[2fr_3fr] gap-x-4 sm:grid-cols-2 sm:gap-x-6 gap-y-8 lg:grid-cols-4">
          {/* Logo + description + compteur live */}
          <div className="col-span-2">
            <Logo className="mb-3" />
            <p className="text-sm text-muted max-w-md leading-relaxed">
              Une plateforme centralisée de location immobilière en
              Afrique. Trouvez l’appartement, la villa ou la chambre d’hôtel
              qu’il vous faut, avec une note sanitaire sur chaque fiche.
            </p>
            <LiveCounter />
          </div>

          {/* Navigation */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-3">
              Navigation
            </h3>
            <ul className="space-y-2 text-sm text-muted">
              <li>
                <Link href="/" className="hover:text-brand transition-colors">
                  Accueil
                </Link>
              </li>
              <li>
                <Link
                  href="/search"
                  className="hover:text-brand transition-colors"
                >
                  Explorer
                </Link>
              </li>
              <li>
                <Link
                  href="/nearby"
                  className="hover:text-brand transition-colors"
                >
                  Autour d’un lieu
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-brand transition-colors">
                  À propos
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-3">
              Contact
            </h3>
            <ul className="space-y-2 text-sm text-muted">
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 flex-shrink-0 text-brand mt-0.5" />
                <span>Abidjan, Côte d’Ivoire</span>
              </li>
              <li className="flex items-start gap-2">
                <Mail className="w-4 h-4 flex-shrink-0 text-brand mt-0.5" />
                <a
                  href="mailto:contact@centraloc.com"
                  className="whitespace-nowrap hover:text-brand transition-colors"
                >
                  contact@centraloc.com
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Ligne du bas */}
        <div className="mt-8 pt-5 border-t border-zinc-200 flex flex-wrap items-center justify-between gap-4 text-xs text-muted">
          <p>
            &copy; {new Date().getFullYear()} CentralLoc. Tous droits réservés.
          </p>
          <EcoToggle />
        </div>
      </div>
    </footer>
  );
}