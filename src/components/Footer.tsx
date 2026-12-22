"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "./Logo";
import { Mail, MapPin } from "lucide-react";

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
  if (pathname.startsWith("/admin")) return null;

  return (
    <footer className="bg-surface border-t border-zinc-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Rangée principale */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Logo + description + compteur live */}
          <div className="col-span-1 md:col-span-2">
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
                  Autour de moi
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
                <MapPin className="w-4 h-4 text-brand mt-0.5" />
                <span>Abidjan, Côte d’Ivoire</span>
              </li>
              <li className="flex items-start gap-2">
                <Mail className="w-4 h-4 text-brand mt-0.5" />
                <a
                  href="mailto:contact@centraloc.com"
                  className="hover:text-brand transition-colors"
                >
                  contact@centraloc.com
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Ligne du bas */}
        <div className="mt-8 pt-6 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted">
          <p>
            &copy; {new Date().getFullYear()} CentralLoc. Tous droits réservés.
          </p>
        </div>
      </div>
    </footer>
  );
}