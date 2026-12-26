import { LegalPage, Section } from "@/components/LegalPage";
import { CONTACT_EMAIL } from "@/lib/contact";
import { SITE_URL, pageMeta } from "@/lib/seo";

const path = "/mentions-legales";
export const metadata = pageMeta({ title: "Mentions légales", description: "Éditeur, contact et hébergement du site CentralLoc.", path });

export default function LegalNoticePage() {
  return (
    <LegalPage title="Mentions légales" path={path} intro={`Qui édite et héberge ${SITE_URL.replace(/^https?:\/\//, "")}.`}>
      <Section title="Éditeur du site">
        <p>CentralLoc, plateforme d’annonces de logements à louer.</p>
        <p>Contact : <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.</p>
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
