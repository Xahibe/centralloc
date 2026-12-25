import { SITE_URL } from "@/lib/seo";

export async function GET() {
  const text = `User-agent: *
Allow: /
Disallow: /admin/
Disallow: /api/admin/
Disallow: /api/
Sitemap: ${SITE_URL}/sitemap.xml
`;
  return new Response(text, {
    headers: { "Content-Type": "text/plain" },
  });
}
