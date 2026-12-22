import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Facade } from "./Facade";

const CARDS = [
  { type: "APARTMENT", title: "Vivre en appartement", look: "bg-white text-ink" },
  { type: "HOUSE", title: "Avoir sa maison", look: "bg-brand text-white lg:-rotate-6 lg:-translate-y-4" },
  { type: "HOTEL_ROOM", title: "Poser ses valises", look: "bg-[#FFEDD5] text-ink" },
  { type: "VILLA", title: "Voir grand en villa", look: "bg-surface text-ink lg:rotate-3" },
];

/** Cartes rognées par le bas de l'accueil : elles se lèvent au survol. */
export function TypeCards() {
  return (
    <div className="overflow-hidden pt-8 lg:pt-10">
      <ul className="mx-auto flex h-60 max-w-7xl snap-x scroll-px-4 gap-3 overflow-x-auto px-4 pt-2 [scrollbar-width:none] sm:px-6 lg:grid lg:h-64 lg:grid-cols-4 lg:gap-5 lg:overflow-visible lg:px-8 lg:pt-6">
        {CARDS.map((c) => (
          <li key={c.type} className="w-[62vw] max-w-64 flex-shrink-0 snap-start lg:w-auto lg:max-w-none">
            <Link prefetch={false} href={`/search?type=${c.type}`} className={`flex h-72 flex-col justify-between rounded-3xl p-5 transition-transform duration-300 hover:-translate-y-6 motion-reduce:transition-none lg:h-80 ${c.look}`}>
              <span className="flex items-start justify-between gap-3">
                <span className="text-balance text-[clamp(1.1rem,5.9vw,1.5rem)] font-extrabold leading-[1.05] tracking-tight">{c.title}</span>
                <ArrowUpRight className="h-6 w-6 flex-shrink-0" aria-hidden />
              </span>
              <Facade type={c.type} className="h-44 w-full lg:h-52" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
