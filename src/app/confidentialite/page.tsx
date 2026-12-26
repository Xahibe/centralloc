import Link from "next/link";
import { Fill, LegalPage, Section } from "@/components/LegalPage";
import { EDITOR, LEAD_RETENTION_MONTHS } from "@/content/legal";
import { CONTACT_EMAIL } from "@/lib/contact";
import { pageMeta } from "@/lib/seo";

const path = "/confidentialite";
export const metadata = pageMeta({ title: "Politique de confidentialité", description: "Quelles données CentralLoc recueille, pourquoi, combien de temps, et comment exercer vos droits.", path });

export default function PrivacyPage() {
  return (
    <LegalPage title="Politique de confidentialité" path={path} intro="Ce que CentralLoc recueille quand vous utilisez le site, pourquoi, et comment garder la main sur vos données.">
      <Section title="Qui est responsable de vos données ?">
        <p><Fill value={EDITOR.name} label="nom ou raison sociale" />, qui édite CentralLoc, <Fill value={EDITOR.address} label="adresse complète" />. Pour toute question : <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.</p>
        <p>Formalité auprès de l’autorité de protection des données : <Fill value={EDITOR.dataDeclaration} label="numéro de déclaration ou « déclaration en cours »" />.</p>
      </Section>
      <Section title="Quand vous envoyez une demande">
        <p>Le formulaire d’une annonce recueille :</p>
        <ul>
          <li><strong>votre nom</strong>, obligatoire ;</li>
          <li><strong>votre e-mail ou votre téléphone</strong> : l’un des deux est nécessaire pour vous répondre ;</li>
          <li><strong>vos dates et votre message</strong>, si vous les indiquez.</li>
        </ul>
        <p>Ces informations servent à traiter votre demande et à vous mettre en relation avec l’établissement. Nous les utilisons parce que vous nous les envoyez dans ce but. Sans elles, nous ne pouvons pas vous répondre. Nous ne les vendons pas et ne les utilisons pas pour de la publicité.</p>
      </Section>
      <Section title="Quand vous cherchez un lieu">
        <ul>
          <li><strong>Lieu saisi</strong> (école, marché…) : son nom est transmis à OpenStreetMap pour trouver sa position.</li>
          <li><strong>Votre position</strong> : elle n’est lue que si vous l’autorisez, pour calculer les distances. Nous ne l’enregistrons pas dans notre base.</li>
          <li><strong>Cartes</strong> : leurs images viennent d’OpenStreetMap, qui reçoit donc votre adresse IP quand une carte s’affiche.</li>
        </ul>
      </Section>
      <Section title="Ce qui reste sur votre appareil">
        <p>Vos favoris et vos lieux de « Ma journée » sont gardés dans votre navigateur. Un cookie retient votre choix « Photos allégées » pendant un an. L’espace d’administration utilise des cookies de connexion et enregistre l’adresse IP des tentatives, pour bloquer les intrusions.</p>
        <p>CentralLoc n’utilise ni cookie publicitaire ni outil de mesure d’audience. Vous pouvez tout effacer dans les réglages de votre navigateur.</p>
      </Section>
      <Section title="Qui reçoit vos données ?">
        <ul>
          <li><strong>CentralLoc</strong>, qui lit et traite les demandes ;</li>
          <li><strong>l’établissement concerné</strong> par votre demande ;</li>
          <li><strong>nos prestataires techniques</strong> : Vercel (hébergement du site), Supabase (base de données) et notre service d’e-mail.</li>
        </ul>
        <p>Si vous touchez un bouton WhatsApp, Facebook ou Twitter, vous passez sur ce service, qui applique ses propres règles.</p>
      </Section>
      <Section title="Où sont-elles stockées ?">
        <p>La base de données se trouve à Paris, en France. Vercel est une société américaine. Vos données sont donc traitées hors d’Afrique de l’Ouest.</p>
      </Section>
      <Section title="Combien de temps ?">
        <p>Nous gardons une demande de contact au plus {LEAD_RETENTION_MONTHS} mois après notre dernier échange. Si elle aboutit à une location, les éléments utiles à la facturation sont gardés pendant la durée exigée par la loi.</p>
      </Section>
      <Section title="Vos droits">
        <p>Vous pouvez à tout moment, gratuitement :</p>
        <ul>
          <li>demander une copie de vos données, les faire corriger ou effacer ;</li>
          <li>vous opposer à leur utilisation ou retirer votre accord, sans effet sur ce qui a déjà été fait ;</li>
          <li>demander à ne plus figurer dans nos fichiers.</li>
        </ul>
        <p>Écrivez à <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. Nous pouvons vous demander de confirmer votre identité.</p>
        <p>Vous pouvez aussi saisir l’autorité de protection des données de votre pays : l’APDP au Bénin, l’IPDCP au Togo, l’ARTCI en Côte d’Ivoire.</p>
      </Section>
      <Section title="Décisions automatiques">
        <p>Aucune décision vous concernant n’est prise automatiquement, et nous n’établissons pas de profil.</p>
      </Section>
      <p className="text-sm text-muted">Voir aussi les <Link href="/mentions-legales" className="font-semibold text-brand underline">mentions légales</Link>.</p>
    </LegalPage>
  );
}
