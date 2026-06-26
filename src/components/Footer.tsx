"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Logo } from "./Logo";
import { Mail, MapPin, Phone, ExternalLink } from "lucide-react";

function LiveCounter() {
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    fetch("/api/properties?limit=1")
      .then((res) => res.json())
      .then((data) => setCount(data.total))
      .catch(() => setCount(null));
  }, []);

  if (count === null) return null;

  return (
    <p className="text-xs text-gray-400 mt-1">
      {count} bien{count > 1 ? "s" : ""} disponible{count > 1 ? "s" : ""} en ce moment
    </p>
  );
}

export function Footer() {
  return (
    <footer className="relative bg-white/80 backdrop-blur-md border-t border-gray-200/50">
      {/* Vague décorative */}
      <div className="absolute top-0 left-0 w-full overflow-hidden leading-none -translate-y-full">
        <svg
          viewBox="0 0 1200 120"
          preserveAspectRatio="none"
          className="w-full h-8 text-white"
          fill="currentColor"
        >
          <path d="M0,0 C300,80 600,0 1200,80 L1200,0 L0,0 Z" />
        </svg>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Rangée principale */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Logo + description + compteur live */}
          <div className="col-span-1 md:col-span-2">
            <Logo className="mb-3" />
            <p className="text-sm text-gray-500 max-w-md leading-relaxed">
              La première plateforme centralisée de location immobilière en
              Afrique. Trouvez l’appartement, la villa ou la chambre d’hôtel
              qu’il vous faut, avec des informations sanitaires vérifiées.
            </p>
            <LiveCounter />
          </div>

          {/* Navigation */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-3">
              Navigation
            </h3>
            <ul className="space-y-2 text-sm text-gray-500">
              <li>
                <Link href="/" className="hover:text-airbnb transition-colors">
                  Accueil
                </Link>
              </li>
              <li>
                <Link
                  href="/search"
                  className="hover:text-airbnb transition-colors"
                >
                  Explorer
                </Link>
              </li>
              <li>
                <Link
                  href="/nearby"
                  className="hover:text-airbnb transition-colors"
                >
                  Autour de moi
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-3">
              Contact
            </h3>
            <ul className="space-y-2 text-sm text-gray-500">
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-airbnb mt-0.5" />
                <span>Abidjan, Côte d’Ivoire</span>
              </li>
              <li className="flex items-start gap-2">
                <Mail className="w-4 h-4 text-airbnb mt-0.5" />
                <a
                  href="mailto:contact@centraloc.com"
                  className="hover:text-airbnb transition-colors"
                >
                  contact@centraloc.com
                </a>
              </li>
              <li className="flex items-start gap-2">
                <Phone className="w-4 h-4 text-airbnb mt-0.5" />
                <a
                  href="tel:+22501020304"
                  className="hover:text-airbnb transition-colors"
                >
                  +225 01 02 03 04
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Ligne du bas */}
        <div className="mt-8 pt-6 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-400">
          <p>
            &copy; {new Date().getFullYear()} CentralLoc. Tous droits réservés.
          </p>
          <div className="flex gap-4">
            <Link
              href="/admin/login"
              className="hover:text-airbnb transition-colors flex items-center gap-1"
            >
              <ExternalLink className="w-3 h-3" />
              Administration
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}