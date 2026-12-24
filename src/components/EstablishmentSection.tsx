import Image from "next/image";
import { Check, Clock, ExternalLink, MapPin } from "lucide-react";
import type { Establishment } from "@/content/establishments";

export function EstablishmentSection({ data }: { data: Establishment }) {
  return (
    <div className="space-y-10">
      <section>
        <h2 className="text-xl font-semibold mb-4">La visite en images</h2>
        <div className="space-y-6">
          {data.tour.map((room) => (
            <div key={room.title}>
              <h3 className="mb-2 text-sm font-semibold text-muted">{room.title}</h3>
              <div className="columns-2 gap-2 sm:columns-3 sm:gap-3">
                {room.photos.map((photo) => (
                  <Image key={photo.src} {...photo} quality={60} sizes="(max-width: 640px) 50vw, 22vw" className="mb-2 w-full break-inside-avoid rounded-xl bg-surface sm:mb-3" />
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-zinc-200 p-5 sm:p-6">
        <p className="text-sm font-semibold text-brand">L’établissement</p>
        <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-ink">{data.name}</h2>
        <p className="mt-3 text-gray-700">{data.intro}</p>
        <p className="mt-5 text-sm font-semibold text-ink">Compris dans le tarif</p>
        <ul className="mt-2 flex flex-wrap gap-2">
          {data.included.map((item) => <li key={item} className="rounded-full bg-brand px-4 py-1.5 text-sm font-semibold text-white">{item}</li>)}
        </ul>
        <p className="mt-6 text-sm font-semibold text-ink">Services sur place</p>
        <ul className="mt-2 grid gap-2 sm:grid-cols-2">
          {data.services.map((item) => <li key={item} className="flex items-start gap-2 text-sm"><Check className="mt-0.5 h-4 w-4 flex-shrink-0 text-brand" /> {item}</li>)}
        </ul>
        <p className="mt-3 text-xs text-muted">Conditions et tarifs des services à confirmer avec l’établissement.</p>
      </section>

      <section>
        <h2 className="text-xl font-semibold mb-4">Travailler et recevoir</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          {data.spaces.map((space) => (
            <div key={space.title} className="rounded-2xl bg-surface p-4">
              <h3 className="font-semibold text-ink">{space.title}</h3>
              <p className="mt-1 text-sm text-gray-700">{space.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-xl font-semibold mb-2">Accès</h2>
        <p className="flex items-start gap-2 text-sm text-gray-700"><MapPin className="mt-0.5 h-4 w-4 flex-shrink-0" /> {data.address}</p>
        <ul className="mt-3 divide-y divide-zinc-100 border-y border-zinc-100">
          {data.access.map((a) => (
            <li key={a.place} className="flex items-center justify-between gap-3 py-2.5 text-sm">
              <span>{a.place}</span>
              <span className="flex flex-shrink-0 items-center gap-1 font-semibold text-ink"><Clock className="h-4 w-4 text-brand" /> {a.time}</span>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-xs text-muted">Durées indiquées par l’établissement.</p>
        <a href={data.website} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1 py-2 text-sm font-semibold text-brand">Site officiel <ExternalLink className="h-4 w-4" /></a>
      </section>
    </div>
  );
}
