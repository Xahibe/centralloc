import Link from "next/link";
import type { Metadata } from "next";
import { Camera, ShieldCheck, Tag, Building2 } from "lucide-react";

export const metadata: Metadata = { title: "À propos" };

const promises = [
  { icon: Camera, title: "Des photos", text: "Chaque annonce présente le bien en images." },
  { icon: ShieldCheck, title: "Une note sanitaire", text: "Une note sur 5 figure sur chaque fiche, avec la date du contrôle lorsqu’elle est renseignée." },
  { icon: Tag, title: "Le loyer affiché", text: "Le loyer mensuel est indiqué avant tout contact." },
];

export default function AboutPage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-10 sm:py-14">
      <h1 className="text-3xl sm:text-4xl font-bold text-ink">La location, plus claire.</h1>
      <p className="mt-4 text-lg text-muted">
        CentralLoc rassemble des appartements, maisons, villas et chambres d’hôtel à louer en Afrique,
        en commençant par l’Afrique de l’Ouest.
      </p>

      <div className="mt-10 grid gap-4 sm:grid-cols-3">
        {promises.map((p) => (
          <div key={p.title} className="rounded-2xl border border-zinc-200 p-5">
            <p.icon className="h-6 w-6 text-brand" aria-hidden />
            <h2 className="mt-3 font-semibold text-ink">{p.title}</h2>
            <p className="mt-1 text-sm text-muted">{p.text}</p>
          </div>
        ))}
      </div>

      <section className="mt-10 rounded-2xl bg-surface p-6 sm:p-8">
        <Building2 className="h-6 w-6 text-brand" aria-hidden />
        <h2 className="mt-3 text-xl font-bold text-ink">Vous êtes une agence ou un hôtel ?</h2>
        <p className="mt-2 text-muted">Écrivez-nous pour présenter vos biens sur CentralLoc.</p>
        <a href="mailto:contact@centraloc.com" className="mt-4 inline-block rounded-full bg-brand px-6 py-3 text-sm font-semibold text-white">
          contact@centraloc.com
        </a>
      </section>

      <Link href="/search" className="mt-8 inline-block font-semibold text-brand">Explorer les biens →</Link>
    </main>
  );
}
