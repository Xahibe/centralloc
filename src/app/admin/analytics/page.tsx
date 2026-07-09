import { formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AnalyticsPage() {
  try {
    const { prisma } = await import("@/lib/prisma");
    const now = new Date();

    const [totalLeads, rentedLeads, totalRevenue, topProperties, leadsPerMonth] =
      await Promise.all([
        prisma.lead.count(),
        prisma.lead.count({ where: { status: "RENTED" } }),
        prisma.invoice.aggregate({
          _sum: { totalAmount: true },
          where: { status: "PAID" },
        }),
        prisma.property.findMany({
          where: { published: true },
          orderBy: { views: "desc" },
          take: 5,
          select: {
            id: true,
            title: true,
            views: true,
            agency: { select: { name: true } },
          },
        }),
        prisma.$queryRaw<{ month: string; count: bigint }[]>`
          SELECT to_char("createdAt", 'YYYY-MM') as month, COUNT(*)::bigint as count
          FROM "Lead"
          WHERE "createdAt" >= now() - interval '6 months'
          GROUP BY month
          ORDER BY month ASC
        `,
      ]);

    const conversionRate =
      totalLeads > 0 ? ((rentedLeads / totalLeads) * 100).toFixed(1) : "0";
    const maxCount = leadsPerMonth.reduce(
      (max, m) => Math.max(max, Number(m.count)),
      0
    );

    return (
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-8">Analytiques</h1>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
            <p className="text-gray-500 text-sm">Total leads</p>
            <p className="text-3xl font-bold">{totalLeads}</p>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
            <p className="text-gray-500 text-sm">Taux de conversion</p>
            <p className="text-3xl font-bold">{conversionRate}%</p>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
            <p className="text-gray-500 text-sm">Revenus commissions</p>
            <p className="text-3xl font-bold">
              {formatPrice(totalRevenue._sum.totalAmount || 0)}
            </p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 mb-8">
          <h2 className="text-lg font-semibold mb-4">Biens les plus consultés</h2>
          <ul className="space-y-2">
            {topProperties.map((p) => (
              <li key={p.id} className="flex justify-between text-sm">
                <span>
                  {p.title}{" "}
                  <span className="text-gray-400">({p.agency.name})</span>
                </span>
                <span className="font-semibold">{p.views} vues</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
          <h2 className="text-lg font-semibold mb-4">Leads par mois</h2>
          <div className="flex items-end gap-2 h-40">
            {leadsPerMonth.map((m) => (
              <div key={m.month} className="flex-1 flex flex-col items-center gap-1">
                <div
                  className="w-full bg-airbnb rounded-t-md"
                  style={{
                    height: `${maxCount > 0 ? (Number(m.count) / maxCount) * 100 : 0}%`,
                  }}
                />
                <span className="text-xs text-gray-500">{m.month}</span>
                <span className="text-xs font-semibold">{Number(m.count)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  } catch (error) {
    console.error(error);
    return (
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-8">Analytiques</h1>
        <p className="text-red-500">Impossible de charger les données analytiques.</p>
      </div>
    );
  }
}