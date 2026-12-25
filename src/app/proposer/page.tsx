import { pageMeta } from "@/lib/seo";
import { ProposeSteps } from "@/components/ProposeSteps";
import { CONTACT_EMAIL } from "@/lib/contact";

export const metadata = pageMeta({
  title: "Proposer un bien : hôtels, résidences et agences",
  description: "Hôtels, résidences, appart’hôtels et agences : présentez vos logements à louer sur CentralLoc en trois étapes.",
  path: "/proposer",
});

export default function ProposePage() {
  return (
    <main className="mx-auto grid max-w-7xl gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:gap-16 lg:px-8 lg:py-16">
      <div className="min-w-0">
        <h1 className="text-[clamp(3rem,13vw,7rem)] font-extrabold leading-[0.95] tracking-[-0.045em]">Montrez vos <span className="text-brand">biens</span>.</h1>
        <p className="mt-6 max-w-md text-lg text-muted">Agences, hôtels et résidences : trois étapes courtes, puis votre message est prêt à envoyer.</p>
        <dl className="mt-10 border-t-2 border-ink">
          <div className="border-b border-zinc-300 py-4"><dt className="text-sm text-muted">Écrire directement</dt><dd className="mt-1 text-lg font-bold sm:text-2xl"><a href={`mailto:${CONTACT_EMAIL}`} className="hover:text-brand">{CONTACT_EMAIL}</a></dd></div>
          <div className="border-b border-zinc-300 py-4"><dt className="text-sm text-muted">Pour qui</dt><dd className="mt-1 text-lg font-bold">Établissements professionnels</dd></div>
        </dl>
      </div>
      <ProposeSteps />
    </main>
  );
}
