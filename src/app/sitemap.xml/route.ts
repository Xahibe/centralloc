import { NextResponse } from "next/server";
import { getCities } from "@/lib/cities";
import { SITE_URL } from "@/lib/seo";

export const dynamic = "force-dynamic";

const day = (d: Date) => d.toISOString().split("T")[0];

export async function GET() {
  const pages: { path: string; lastmod?: string }[] = ["/", "/search", "/nearby", "/about", "/proposer", "/confidentialite", "/mentions-legales", "/conditions"].map((path) => ({ path }));
  let complete = true;
  try {
    // Lecture directe de la base : l'ancien appel à l'API du site pouvait échouer et vider la liste.
    const { prisma } = await import("@/lib/prisma");
    const [cities, properties] = await Promise.all([
      getCities(),
      prisma.property.findMany({
        where: { published: true, agency: { active: true } },
        select: { id: true, updatedAt: true },
        orderBy: { createdAt: "desc" },
        take: 45000,
      }),
    ]);
    pages.push(...cities.map((c) => ({ path: `/louer/${c.slug}`, lastmod: day(c.updatedAt) })));
    pages.push(...properties.map((p) => ({ path: `/property/${encodeURIComponent(p.id)}`, lastmod: day(p.updatedAt) })));
  } catch (error) {
    console.error("Sitemap : lecture des biens impossible", error);
    complete = false;
  }
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((p) => `  <url><loc>${SITE_URL}${p.path}</loc>${p.lastmod ? `<lastmod>${p.lastmod}</lastmod>` : ""}</url>`).join("\n")}
</urlset>`;
  return new NextResponse(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      // Une liste incomplète n'est jamais gardée en mémoire.
      "Cache-Control": complete ? "public, max-age=3600, s-maxage=3600" : "no-store",
    },
  });
}
