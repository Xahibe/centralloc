import { formatPrice } from "@/lib/utils";
import { PageHeader } from "@/components/admin/PageHeader";
import { KpiCard, Panel, BarList } from "@/components/admin/Charts";
import { PROPERTY_TYPES } from "@/lib/propertyLabels";

export const dynamic = "force-dynamic";

async function load() {
  const { prisma } = await import("@/lib/prisma");
  const [totalLeads, rentedLeads, revenue, top, byType, agencies] = await Promise.all([
    prisma.lead.count(),
    prisma.lead.count({ where: { status: "RENTED" } }),
    prisma.invoice.aggregate({ _sum: { totalAmount: true }, where: { status: "PAID" } }),
    prisma.property.findMany({ where: { published: true }, orderBy: { views: "desc" }, take: 5, select: { title: true, views: true } }),
    prisma.property.groupBy({ by: ["type"], _count: { _all: true } }),
    prisma.agency.findMany({
      where: { active: true },
      select: { name: true, _count: { select: { leads: true } }, leads: { where: { status: "RENTED" }, select: { id: true } } },
    }),
  ]);
  return { totalLeads, rentedLeads, revenue: revenue._sum.totalAmount || 0, top, byType, agencies };
}

export default async function AnalyticsPage() {
  let data: Awaited<ReturnType<typeof load>>;
  try {
    data = await load();
  } catch (error) {
    console.error(error);
    return (
      <div>
        <PageHeader title="Analytiques" />
        <p className="text-red-700">Impossible de charger les données. Réessayez dans quelques instants.</p>
      </div>
    );
  }

  const conversion = data.totalLeads ? Math.round((data.rentedLeads / data.totalLeads) * 100) : 0;

  return (
    <div>
      <PageHeader title="Analytiques" subtitle="Depuis le début" />
      <div className="mb-4 grid gap-3 sm:grid-cols-3 sm:gap-4">
        <KpiCard label="Demandes reçues" value={data.totalLeads} />
        <KpiCard label="Taux de location" value={`${conversion} %`} hint={`${data.rentedLeads} demande(s) conclue(s)`} />
        <KpiCard label="Commissions encaissées" value={formatPrice(data.revenue)} />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Biens les plus consultés">
          <BarList data={data.top.map((p) => ({ label: p.title, value: p.views, detail: `${p.views} vue${p.views > 1 ? "s" : ""}` }))} />
        </Panel>
        <Panel title="Biens par type">
          <BarList data={data.byType.map((t) => ({ label: PROPERTY_TYPES[t.type] ?? t.type, value: t._count._all }))} />
        </Panel>
        <Panel title="Demandes par agence" className="lg:col-span-2">
          <BarList
            data={data.agencies.map((a) => ({
              label: a.name,
              value: a._count.leads,
              detail: `${a._count.leads} demande(s), ${a.leads.length} louée(s)`,
            }))}
          />
        </Panel>
      </div>
    </div>
  );
}
