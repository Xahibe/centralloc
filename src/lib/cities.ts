import { cache } from "react";
import { cityOf, slugify } from "./seo";

export interface City { name: string; slug: string; count: number; updatedAt: Date }

/** Villes qui ont au moins une annonce en ligne, la plus fournie d'abord. */
export const getCities = cache(async (): Promise<City[]> => {
  const { prisma } = await import("@/lib/prisma");
  const groups = await prisma.property.groupBy({
    by: ["location"],
    where: { published: true, agency: { active: true } },
    _count: { _all: true },
    _max: { updatedAt: true },
  });
  const cities = new Map<string, City>();
  for (const g of groups) {
    const name = cityOf(g.location);
    const slug = slugify(name);
    if (!slug) continue;
    const updatedAt = g._max.updatedAt || new Date(0);
    const c = cities.get(slug);
    if (!c) cities.set(slug, { name, slug, count: g._count._all, updatedAt });
    else {
      c.count += g._count._all;
      if (updatedAt > c.updatedAt) c.updatedAt = updatedAt;
    }
  }
  return Array.from(cities.values()).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
});
