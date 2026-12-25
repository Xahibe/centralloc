import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { pageMeta } from "@/lib/seo";
import { Facade } from "@/components/Facade";

export const metadata = pageMeta({
  title: "À propos",
  description: "CentralLoc rassemble des appartements, maisons, villas et chambres d’hôtel à louer, en commençant par l’Afrique de l’Ouest.",
  path: "/about",
});

const promises = [
  { title: "Des photos", text: "Chaque annonce présente le bien en images." },
  { title: "Une note sanitaire", text: "Quand un contrôle a eu lieu, sa note sur 5 et sa date figurent sur la fiche." },
  { title: "Le prix affiché", text: "Le loyer au mois ou le tarif à la nuit est indiqué avant tout contact." },
];

export default function AboutPage() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
      <h1 className="text-[clamp(3rem,13vw,8.5rem)] font-extrabold leading-[0.95] tracking-[-0.045em]">La location, plus <span className="text-brand">claire</span>.</h1>
      <div className="mt-10 grid gap-10 lg:mt-16 lg:grid-cols-2 lg:gap-16">
        <div className="relative self-start p-5 before:absolute before:left-0 before:top-0 before:h-8 before:w-8 before:border-l-2 before:border-t-2 before:border-ink after:absolute after:bottom-0 after:right-0 after:h-8 after:w-8 after:border-b-2 after:border-r-2 after:border-ink">
          <div className="grid grid-cols-2 gap-5 bg-[#FFEDD5] p-6 text-ink sm:p-10">
            {["APARTMENT", "HOUSE", "HOTEL_ROOM", "VILLA"].map((t) => <Facade key={t} type={t} className="w-full" />)}
          </div>
        </div>
        <div>
          <p className="text-balance text-2xl font-bold leading-snug tracking-tight sm:text-3xl">CentralLoc rassemble des appartements, maisons, villas et chambres d’hôtel à louer en Afrique, en commençant par l’Afrique de l’Ouest.</p>
          <ol className="mt-10 border-t-2 border-ink">
            {promises.map((p, i) => (
              <li key={p.title} className="flex gap-5 border-b border-zinc-300 py-5">
                <span className="w-8 flex-shrink-0 text-sm font-bold text-brand">0{i + 1}</span>
                <div><h2 className="text-xl font-bold">{p.title}</h2><p className="mt-1 text-muted">{p.text}</p></div>
              </li>
            ))}
          </ol>
          <Link href="/search" className="mt-8 inline-flex min-h-11 items-center gap-2 text-lg font-bold hover:text-brand">Explorer les biens <ArrowUpRight className="h-5 w-5" /></Link>
        </div>
      </div>
    </main>
  );
}
