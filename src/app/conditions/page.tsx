import Link from "next/link";
import { LegalPage, Section } from "@/components/LegalPage";
import { CONTACT_EMAIL } from "@/lib/contact";
import { pageMeta } from "@/lib/seo";

const path = "/conditions";
export const metadata = pageMeta({ title: "Conditions d’utilisation", description: "Les règles d’utilisation de CentralLoc : rôle du site, demandes de contact, prix et responsabilités.", path });

export default function TermsPage() {
  return (
    <LegalPage title="Conditions d’utilisation" path={path} intro="Les règles simples qui s’appliquent quand vous consultez CentralLoc ou envoyez une demande.">
      <Section title="Le rôle de CentralLoc">
        <p>CentralLoc présente des logements proposés par des professionnels (hôtels, résidences, appart’hôtels, agences) et transmet les demandes des visiteurs. CentralLoc n’est pas propriétaire des logements.</p>
        <p>Le contrat de location ou de séjour se conclut directement entre vous et l’établissement, selon les conditions de celui-ci.</p>
      </Section>
      <Section title="Votre demande">
        <p>Consulter le site et envoyer une demande est gratuit pour les visiteurs. Une demande n’est <strong>pas une réservation</strong> : elle ne vous engage pas et ne bloque pas le logement. La réservation n’existe qu’une fois confirmée par l’établissement.</p>
        <p>Donnez des informations exactes et n’envoyez pas de demande au nom d’une autre personne sans son accord.</p>
      </Section>
      <Section title="Prix et disponibilités">
        <p>Les prix sont en francs CFA et indiqués par l’établissement. Demandez-lui de confirmer, avant tout paiement, le prix total, les taxes, les frais, la caution et les conditions d’annulation. Le calendrier affiché est indicatif.</p>
      </Section>
      <Section title="Aucun paiement sur le site">
        <p>CentralLoc n’encaisse aucun paiement en ligne. Si quelqu’un vous demande de l’argent au nom de CentralLoc, ne payez pas et prévenez-nous à <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.</p>
      </Section>
      <Section title="Avis des clients">
        <p>Seul un client dont la location a été confirmée peut laisser un avis, une fois par location. Nous ne modifions pas les avis. Nous retirons ceux qui sont injurieux, hors sujet ou qui révèlent des informations privées.</p>
      </Section>
      <Section title="Contenu des annonces">
        <p>Les établissements fournissent les descriptions, les photos et les équipements, et répondent de leur exactitude. Nous corrigeons ou retirons une annonce fausse dès que nous en avons connaissance. Les distances de « Ma journée » sont calculées à vol d’oiseau : le trajet réel est plus long.</p>
      </Section>
      <Section title="Bon usage">
        <p>Il est interdit d’envoyer de fausses demandes, de copier les annonces en masse ou de perturber le fonctionnement du site.</p>
      </Section>
      <Section title="Responsabilité">
        <p>Nous faisons notre possible pour garder le site accessible et à jour, sans garantir qu’il le soit en permanence. Rien dans ces conditions ne limite les droits que la loi vous donne.</p>
      </Section>
      <Section title="Vos données">
        <p>Elles sont traitées comme l’explique la <Link href="/confidentialite">politique de confidentialité</Link>.</p>
      </Section>
      <Section title="Modifications">
        <p>Ces conditions peuvent évoluer ; la date en haut de page indique la dernière version. En cas de désaccord, écrivez-nous d’abord pour chercher une solution.</p>
      </Section>
    </LegalPage>
  );
}
