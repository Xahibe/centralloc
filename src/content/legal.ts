/**
 * Identité de l'éditeur, affichée sur les pages légales.
 * Une valeur vide s'affiche « à compléter » : ne pas mettre en ligne tant qu'il en reste.
 */
export const EDITOR = {
  /** Nom et prénom, ou raison sociale. */
  name: "",
  /** Forme juridique (entreprise individuelle, SARL…). */
  form: "",
  /** Adresse géographique complète : rue ou quartier, ville, pays. */
  address: "",
  phone: "",
  /** Registre du commerce (RCCM), ou « non immatriculé ». */
  register: "",
  /** Identifiant fiscal, ou « non assujetti ». */
  taxId: "",
  /** Responsable de la publication. */
  publisher: "",
  /** Pays dont le droit s'applique aux conditions d'utilisation. */
  law: "",
  /** Numéro de déclaration à l'autorité de protection des données, ou « déclaration en cours ». */
  dataDeclaration: "",
};

/** Durée de conservation des demandes de contact, en mois. */
export const LEAD_RETENTION_MONTHS = 12;

export const LEGAL_UPDATED = "26 décembre 2026";
