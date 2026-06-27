import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";

  // Type pour les pages avec lastmod optionnel
  type SitemapPage = {
    url: string;
    lastmod?: string;
    priority: string;
  };

  const staticPages: SitemapPage[] = [
    { url: `${baseUrl}/`, priority: "1.0" },
    { url: `${baseUrl}/search`, priority: "0.8" },
    { url: `${baseUrl}/nearby`, priority: "0.7" },
  ];

  const properties = await prisma.property.findMany({
    where: { published: true, agency: { active: true } },
    select: { id: true, updatedAt: true },
  });

  const propertyPages: SitemapPage[] = properties.map((p) => ({
    url: `${baseUrl}/property/${p.id}`,
    lastmod: p.updatedAt.toISOString(),
    priority: "0.9",
  }));

  const allPages = [...staticPages, ...propertyPages];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allPages
  .map(
    (page) => `  <url>
    <loc>${page.url}</loc>
    ${page.lastmod ? `<lastmod>${page.lastmod}</lastmod>` : ""}
    <priority>${page.priority}</priority>
  </url>`
  )
  .join("\n")}
</urlset>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}