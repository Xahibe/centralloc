import Link from "next/link";
import { LEGAL_UPDATED } from "@/content/legal";

const PAGES = [
  ["/confidentialite", "Confidentialité"],
  ["/mentions-legales", "Mentions légales"],
  ["/conditions", "Conditions d’utilisation"],
];

export function LegalPage({ title, path, intro, children }: { title: string; path: string; intro: string; children: React.ReactNode }) {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:py-16">
      <nav aria-label="Textes légaux" className="mb-8 flex flex-wrap gap-2 text-sm">
        {PAGES.map(([href, label]) => (
          <Link key={href} href={href} aria-current={href === path ? "page" : undefined} className={`inline-flex min-h-11 items-center rounded-full border px-4 font-semibold ${href === path ? "border-ink bg-ink text-white" : "border-zinc-300 hover:border-brand"}`}>{label}</Link>
        ))}
      </nav>
      <h1 className="text-balance text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">{title}</h1>
      <p className="mt-4 text-lg text-muted">{intro}</p>
      <p className="mt-2 text-sm text-muted">Dernière mise à jour : {LEGAL_UPDATED}</p>
      <div className="mt-10 space-y-10">{children}</div>
    </main>
  );
}

export function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-zinc-300 pt-6">
      <h2 className="mb-3 text-xl font-bold">{title}</h2>
      <div className="space-y-3 leading-relaxed text-gray-700 [&_a]:font-semibold [&_a]:text-brand [&_a]:underline [&_li]:mt-2 [&_strong]:text-ink [&_ul]:list-disc [&_ul]:pl-5">{children}</div>
    </section>
  );
}

/** Valeur fournie par l'éditeur, ou repère bien visible si elle manque. */
export function Fill({ value, label }: { value: string; label: string }) {
  return value ? <>{value}</> : <mark className="rounded bg-yellow-200 px-1 text-ink">[à compléter : {label}]</mark>;
}
