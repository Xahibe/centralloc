"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";

const TAGS = [
  { label: "Mon école", start: "École ", pos: "left-8 top-[14%] -rotate-6" },
  { label: "Mon bureau", start: "Bureau ", pos: "right-8 top-[9%] rotate-3" },
  { label: "Le marché", start: "Marché ", pos: "left-2 top-[50%] rotate-3" },
  { label: "La plage", start: "Plage ", pos: "right-3 top-[54%] -rotate-3" },
];

/** Le titre est la recherche : la phrase se termine par le lieu que tape le visiteur. */
export function HeroPhrase() {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [place, setPlace] = useState("");
  const pick = (start: string) => {
    setPlace(start);
    input.current?.focus();
  };

  return (
    <div className="relative mx-auto max-w-7xl px-4 pt-12 sm:px-6 sm:pt-16 lg:px-8">
      {TAGS.map((t, i) => (
        <button key={t.label} type="button" onClick={() => pick(t.start)} className={`tag-float absolute z-10 hidden items-center gap-1.5 rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-ink shadow-lg hover:bg-[#FFEDD5] xl:inline-flex ${t.pos}`} style={{ animationDelay: `${i * -1.3}s` }}>
          <MapPin className="h-4 w-4 text-brand" /> {t.label}
        </button>
      ))}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (place.trim().length >= 3) router.push(`/nearby?place=${encodeURIComponent(place.trim())}`);
          else input.current?.focus();
        }}
        className="text-center"
      >
        <h1 className="text-[clamp(3rem,14vw,8.5rem)] font-extrabold leading-[0.95] tracking-[-0.045em]">Logez près de</h1>
        <div className="mx-auto mt-3 flex max-w-4xl items-center gap-3 border-b-4 border-white pb-2 focus-within:border-brand sm:mt-5 sm:gap-5">
          <input
            ref={input}
            value={place}
            onChange={(e) => setPlace(e.target.value)}
            aria-label="Un lieu de votre quotidien"
            placeholder="mon école"
            autoComplete="off"
            enterKeyHint="search"
            className="min-w-0 flex-1 bg-transparent text-[clamp(2rem,9vw,5.5rem)] font-extrabold leading-tight tracking-[-0.04em] text-white outline-none [word-spacing:0.12em] placeholder:text-white/55"
          />
          <button type="submit" aria-label="Voir les biens autour" className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-full bg-brand text-white transition hover:bg-brand-dark sm:h-20 sm:w-20">
            <ArrowRight className="h-6 w-6 sm:h-9 sm:w-9" />
          </button>
        </div>
        <ul className="mt-5 flex flex-wrap justify-center gap-2 xl:hidden">
          {TAGS.map((t) => (
            <li key={t.label}>
              <button type="button" onClick={() => pick(t.start)} className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-white/40 px-4 text-sm font-semibold">
                <MapPin className="h-4 w-4" /> {t.label}
              </button>
            </li>
          ))}
        </ul>
        <p className="mx-auto mt-6 max-w-xl text-base text-white/80">
          Ajoutez la ville pour être précis, par exemple « marché Dantokpa, Cotonou ». Ou{" "}
          <Link href="/search" className="font-semibold text-white underline underline-offset-4">cherchez par ville</Link>.
        </p>
      </form>
    </div>
  );
}
