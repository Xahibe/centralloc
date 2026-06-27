import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

interface SitemapPage {
  url: string;
  priority: string;
  changefreq: string;
  lastmod?: string;
}

export async function GET() {
  const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";
  const today = new Date().toISOString().split("T")[0];

  // Pages statiques
  const staticPages: SitemapPage[] = [
    { url: `${baseUrl}/`, priority: "1.0", changefreq: "daily", lastmod: today },
    { url: `${baseUrl}/search`, priority: "0.8", changefreq: "daily" },
    { url: `${baseUrl}/nearby`, priority: "0.7", changefreq: "daily" },
  ];

  let propertyPages: SitemapPage[] = [];

  // Essayer de récupérer les biens via l'API (évite d'importer Prisma directement)
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3000); // 3 secondes max

    const res = await fetch(`${baseUrl}/api/properties?limit=500`, {
      signal: controller.signal,
    });

    clearTimeout(timeout);

    if (res.ok) {
      const data = await res.json();
      propertyPages = data.properties.map((p: any) => ({
        url: `${baseUrl}/property/${p.id}`,
        priority: "0.9",
        changefreq: "weekly",
        lastmod: p.updatedAt
          ? new Date(p.updatedAt).toISOString().split("T")[0]
          : today,
      }));
    }
  } catch (error) {
    // En cas d'échec (build, DB inaccessible, timeout), on garde seulement les pages statiques
    console.warn(
      "Sitemap : impossible de récupérer les biens via l'API",
      error instanceof Error ? error.message : "Unknown error"
    );
  }

  const allPages = [...staticPages, ...propertyPages];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allPages
  .map(
    (page) => `  <url>
    <loc>${page.url}</loc>
    <lastmod>${page.lastmod || today}</lastmod>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
  </url>`
  )
  .join("\n")}
</urlset>`;

  return new NextResponse(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
