export async function GET() {
  const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";
  const text = `User-agent: *
Allow: /
Disallow: /admin/
Disallow: /api/admin/
Disallow: /api/
Sitemap: ${baseUrl}/sitemap.xml
`;
  return new Response(text, {
    headers: { "Content-Type": "text/plain" },
  });
}
