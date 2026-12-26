import { Fill, LegalPage, Section } from "@/components/LegalPage";
import { EDITOR } from "@/content/legal";
import { CONTACT_EMAIL } from "@/lib/contact";
import { SITE_URL, pageMeta } from "@/lib/seo";

const path = "/mentions-legales";
export const metadata = pageMeta({ title: "Mentions légales", description: "Éditeur, contact et hébergement du site CentralLoc.", path });

export default function LegalNoticePage() {
  const rows: [string, React.ReactNode][] = [
    ["Nom", <Fill key="n" value={EDITOR.name} label="nom ou raison sociale" />],
    ["Statut", <Fill key="f" value={EDITOR.form} label="forme juridique" />],
    ["Adresse", <Fill key="a" value={EDITOR.address} label="adresse complète" />],
    ["Téléphone", <Fill key="p" value={EDITOR.phone} label="téléphone" />],
    ["E-mail", <a key="e" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>],
    ["Registre du commerce", <Fill key="r" value={EDITOR.register} label="numéro RCCM ou « non immatriculé »" />],
    ["Identifiant fiscal", <Fill key="t" value={EDITOR.taxId} label="numéro ou « non assujetti »" />],
    ["Responsable de la publication", <Fill key="d" value={EDITOR.publisher} label="nom et prénom" />],
  ];
  return (
    <LegalPage title="Mentions légales" path={path} intro={`Qui édite et héberge ${SITE_URL.replace(/^https?:\/\//, "")}.`}>
      <Section title="Éditeur du site">
        <dl>
          {rows.map(([k, v]) => (
            <div key={k} className="grid gap-1 border-b border-zinc-200 py-3 sm:grid-cols-[14rem_1fr]"><dt className="text-muted">{k}</dt><dd className="min-w-0 break-words font-medium text-ink">{v}</dd></div>
          ))}
        </dl>
      </Section>
      <Section title="Hébergement">
        <p>Site : Vercel Inc., États-Unis, <a href="https://vercel.com" rel="noopener noreferrer">vercel.com</a>.</p>
        <p>Base de données : Supabase, <a href="https://supabase.com" rel="noopener noreferrer">supabase.com</a>, serveurs à Paris (France).</p>
      </Section>
      <Section title="Contenus et photos">
        <p>Les textes, les dessins et la mise en page du site appartiennent à CentralLoc. Les photos et les informations d’un établissement restent la propriété de celui-ci. Toute reprise demande l’accord écrit de leur propriétaire.</p>
        <p>Fonds de carte : © les contributeurs d’<a href="https://www.openstreetmap.org/copyright" rel="noopener noreferrer">OpenStreetMap</a>.</p>
      </Section>
      <Section title="Signaler un contenu">
        <p>Une annonce vous paraît fausse, une photo est utilisée sans accord ? Écrivez à <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> en indiquant l’adresse de la page et le motif.</p>
      </Section>
    </LegalPage>
  );
}
