export const dynamic = "force-dynamic";

export default async function AnalyticsPage() {
  try {
    const { prisma } = await import("@/lib/prisma");
    const { formatPrice } = await import("@/lib/utils");
    // ... le reste du code
    return ( /* ... */ );
  } catch (error) {
    console.error(error);
    return <p className="text-red-500">Impossible de charger les analytiques.</p>;
  }
}