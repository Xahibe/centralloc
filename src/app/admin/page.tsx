import { Building2, Home, Users, Receipt } from "lucide-react";
import { formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  let stats: any = null;
  let agencyPerformance: any[] = [];

  try {
    const { prisma } = await import("@/lib/prisma");

    const now = new Date();
    const firstOfThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [agencies, properties, leadsThisMonth, unpaidInvoices, agencyStats] =
      await Promise.all([
        prisma.agency.count({ where: { active: true } }),
        prisma.property.count({ where: { published: true } }),
        prisma.lead.count({
          where: { createdAt: { gte: firstOfThisMonth } },
        }),
        prisma.invoice.aggregate({
          where: { status: "UNPAID" },
          _sum: { totalAmount: true },
        }),
        prisma.agency.findMany({
          where: { active: true },
          select: {
            name: true,
            _count: { select: { leads: true } },
            leads: {
              where: { status: "RENTED" },
              select: { id: true },
            },
          },
        }),
      ]);

    stats = {
      agencies,
      properties,
      leadsThisMonth,
      unpaidTotal: unpaidInvoices._sum.totalAmount || 0,
    };

    agencyPerformance = agencyStats.map((a) => ({
      name: a.name,
      totalLeads: a._count.leads,
      rentedLeads: a.leads.length,
      conversionRate:
        a._count.leads > 0
          ? ((a.leads.length / a._count.leads) * 100).toFixed(1)
          : "0",
    }));
  } catch (error) {
    console.error("Erreur dashboard :", error);
    return (
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-8">Tableau de bord</h1>
        <p className="text-red-500">Impossible de charger les données du tableau de bord.</p>
      </div>
    );
  }

  const cards = [
    { label: "Agences actives", value: stats.agencies, icon: Building2, color: "text-blue-600", bg: "bg-blue-50" },
    { label: "Biens publiés", value: stats.properties, icon: Home, color: "text-green-600", bg: "bg-green-50" },
    { label: "Leads ce mois", value: stats.leadsThisMonth, icon: Users, color: "text-purple-600", bg: "bg-purple-50" },
    { label: "Factures impayées", value: formatPrice(stats.unpaidTotal), icon: Receipt, color: "text-red-600", bg: "bg-red-50" },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-8">Tableau de bord</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {cards.map((card) => (
          <div key={card.label} className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 flex items-center gap-4">
            <div className={`p-3 rounded-full ${card.bg}`}>
              <card.icon className={`w-6 h-6 ${card.color}`} />
            </div>
            <div>
              <p className="text-sm text-gray-500">{card.label}</p>
              <p className="text-2xl font-semibold text-gray-900">{card.value}</p>
            </div>
          </div>
        ))}
      </div>

      {agencyPerformance.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Performance des agences</h2>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 border-b">
                <th className="pb-2">Agence</th>
                <th className="pb-2">Total leads</th>
                <th className="pb-2">Loués</th>
                <th className="pb-2">Conversion</th>
              </tr>
            </thead>
            <tbody>
              {agencyPerformance.map((perf) => (
                <tr key={perf.name} className="border-b last:border-0">
                  <td className="py-2">{perf.name}</td>
                  <td className="py-2">{perf.totalLeads}</td>
                  <td className="py-2">{perf.rentedLeads}</td>
                  <td className="py-2">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        parseFloat(perf.conversionRate) > 50
                          ? "bg-green-50 text-green-700"
                          : "bg-yellow-50 text-yellow-700"
                      }`}
                    >
                      {perf.conversionRate}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}