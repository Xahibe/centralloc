/** Présentation des établissements : uniquement les informations tirées de leurs propres fiches. */
export interface Establishment {
  name: string;
  intro: string;
  included: string[];
  services: string[];
  spaces: { title: string; text: string }[];
  access: { place: string; time: string }[];
  address: string;
  website: string;
  /** Pays, code à deux lettres. */
  country: string;
  /** Numéro pas encore confirmé sur WhatsApp : bouton masqué. */
  hideWhatsApp?: boolean;
  tour: { title: string; photos: { src: string; alt: string; width: number; height: number }[] }[];
}

const p = (name: string, alt: string, width: number, height: number) => ({ src: `/ombrelles/${name}.jpg`, alt, width, height });

export const ESTABLISHMENTS: Record<string, Establishment> = {
  "les-ombrelles": {
    name: "Les Ombrelles Appart’Hôtel",
    intro: "Au cœur de Cotonou, la liberté d’un appartement tout équipé avec les services d’un hôtel : cuisine et chambres séparées, ménage régulier et room service.",
    included: ["Électricité", "Eau", "Wi-Fi", "Ménage"],
    services: ["Réception ouverte 24 h/24, 7 j/7", "Agent de sécurité et vidéosurveillance", "Parking télésurveillé", "Petit-déjeuner", "Blanchisserie", "Service de navette", "Conciergerie : location de voiture, chef à domicile", "Espace salon dans le lobby"],
    spaces: [
      { title: "Coworking et réunion", text: "Des espaces de travail et de réunion sur place." },
      { title: "Salle de réception", text: "Jusqu’à 40 personnes, en U, en théâtre ou en réunion, avec écran de projection, sonorisation et Wi-Fi haut débit." },
      { title: "Terrasse panoramique", text: "Au 4ᵉ étage, jusqu’à 120 personnes." },
    ],
    access: [
      { place: "Aéroport", time: "11 min" },
      { place: "Place de l’Amazone et Palais des Congrès", time: "12 min" },
      { place: "Marché de Ganhi et plage", time: "15 min" },
    ],
    address: "Îlot 1505, parcelle H, rue 2521A, quartier Vedoko, Cotonou",
    website: "https://lesombrellesappart.bj/",
    country: "BJ",
    hideWhatsApp: true,
    tour: [
      { title: "Les deux chambres", photos: [p("chambre-orange", "Chambre avec lit double, bureau et climatiseur", 1280, 960), p("chambre-bleue", "Seconde chambre avec lit double et télévision", 1280, 960), p("chambre-orange-2", "Chambre avec armoire à miroirs", 1280, 960)] },
      { title: "Le séjour et la salle de bain", photos: [p("salon", "Salon avec canapé, deux fauteuils et table à manger", 959, 1280), p("salle-de-bain", "Douche séparée, lavabo et chauffe-eau", 960, 1280)] },
      { title: "La cuisine", photos: [p("cuisine", "Évier, cuisinière et vaisselle", 960, 1280), p("coin-repas", "Réfrigérateur, micro-ondes et bouilloire", 960, 1280), p("rangements", "Tiroirs à couverts et casseroles", 960, 1280)] },
    ],
  },
};
