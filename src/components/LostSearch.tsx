"use client";

import { useState } from "react";
import Link from "next/link";
import { MapPin } from "lucide-react";
import { CONTACT_EMAIL } from "@/lib/contact";
import { PlaceSearch } from "./PlaceSearch";
import { PROPERTY_TYPES } from "@/lib/propertyLabels";

/** Bloc commun aux pages 404 et d'erreur : un repère qui suit la souris et une relance de recherche. */
export function LostSearch({ code, title, text, children }: { code?: string; title: string; text: string; children?: React.ReactNode }) {
  const [pin, setPin] = useState({ x: 50, y: 50 });

  return (
    <main
      className="mx-auto max-w-2xl px-4 py-12 text-center"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setPin({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
      }}
    >
      <div
        aria-hidden
        className="relative mb-6 h-40 overflow-hidden rounded-3xl border border-zinc-200 bg-surface"
        style={{ backgroundImage: "linear-gradient(#e4e4e7 1px, transparent 1px), linear-gradient(90deg, #e4e4e7 1px, transparent 1px)", backgroundSize: "32px 32px" }}
      >
        {code && <span className="absolute inset-0 flex items-center justify-center text-7xl font-extrabold text-ink/10">{code}</span>}
        <MapPin
          className="absolute h-10 w-10 -translate-x-1/2 -translate-y-full text-brand transition-all duration-300 motion-reduce:transition-none"
          style={{ left: `${Math.min(92, Math.max(8, pin.x))}%`, top: `${Math.min(90, Math.max(35, pin.y))}%` }}
        />
      </div>
      <h1 className="text-2xl font-bold text-ink sm:text-3xl">{title}</h1>
      <p className="mt-2 mb-6 text-muted">{text}</p>
      {children}
      <PlaceSearch />
      <ul className="mt-4 flex flex-wrap justify-center gap-2 text-sm">
        {Object.entries(PROPERTY_TYPES).map(([value, label]) => (
          <li key={value}>
            <Link href={`/search?type=${value}`} className="inline-block rounded-full border border-gray-300 bg-white px-4 py-2 text-ink hover:border-brand">{label}</Link>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-sm text-muted">
        <Link href="/" className="font-semibold text-brand">Accueil</Link>
        {" · "}
        <a href={`mailto:${CONTACT_EMAIL}`} className="hover:text-brand">Nous écrire</a>
      </p>
    </main>
  );
}
