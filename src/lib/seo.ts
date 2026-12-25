import type { Metadata } from "next";

export const SITE_URL = (process.env.NEXTAUTH_URL || "https://centralloc.site").replace(/\/$/, "");
const SHARE_IMAGE = { url: "/partage.png", width: 1200, height: 630, alt: "CentralLoc" };

/** Balises d'une page publique : chaque page se désigne elle-même comme adresse de référence. */
export function pageMeta({ title, description, path, image, fullTitle }: {
  title: string; description: string; path: string;
  image?: { url: string; alt: string };
  /** Titre déjà complet : n'ajoute pas « | CentralLoc ». */
  fullTitle?: boolean;
}): Metadata {
  const images = [image || SHARE_IMAGE];
  return {
    title: fullTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", locale: "fr_FR", siteName: "CentralLoc", title, description, url: path, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

/** « Cotonou, Vedoko » : la ville est toujours en premier. */
export const cityOf = (location: string) => location.split(",")[0].trim();
export const districtOf = (location: string) => location.split(",").slice(1).join(",").trim();

export const slugify = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const cityPath = (location: string) => `/louer/${slugify(cityOf(location))}`;

export const absolute = (path: string) => (path.startsWith("http") ? path : `${SITE_URL}${path}`);

export function breadcrumb(items: [name: string, path: string][]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: absolute(path) })),
  };
}
