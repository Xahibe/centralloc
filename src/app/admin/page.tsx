import Link from "next/link";
import { ChevronRight, Plus } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { PageHeader } from "@/components/admin/PageHeader";
import { KpiCard, Panel, ColumnChart, BarList, Empty } from "@/components/admin/Charts";
import { lastSixMonths, sixMonthsAgo } from "@/lib/adminStats";

export const dynamic = "force-dynamic";

const STATUS: Record<string, string> = { SENT: "En attente", RENTED: "Loué", LOST: "Perdu" };

async function load() {
  const { prisma } = await import("@/lib/prisma");
  const now = new Date();
  const firstOfThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const [agencies, published, drafts, leadsThisMonth, unpaid, pending, recentDates, byStatus, latest] = await Promise.all([
    prisma.agency.count({ where: { active: true } }),
    prisma.property.count({ where: { published: true } }),
    prisma.property.count({ where: { published: false } }),
    prisma.lead.count({ where: { createdAt: { gte: firstOfThisMonth } } }),
    prisma.invoice.aggregate({ where: { status: "UNPAID" }, _sum: { totalAmount: true }, _count: { _all: true } }),
    prisma.lead.count({ where: { status: "SENT", property: { isNot: null } } }),
    prisma.lead.findMany({ where: { createdAt: { gte: sixMonthsAgo() } }, select: { createdAt: true } }),
    prisma.lead.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.lead.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      select: { id: true, clientName: true, status: true, createdAt: true, property: { select: { title: true } } },
    }),
  ]);

  return {
    agencies,
    published,
    drafts,
    leadsThisMonth,
    pending,
    unpaidCount: unpaid._count._all,
    unpaidTotal: unpaid._sum.totalAmount || 0,
    months: lastSixMonths(recentDates.map((l) => l.createdAt)),
    statuses: byStatus.map((s) => ({ label: STATUS[s.status] ?? s.status, value: s._count._all })),
    latest,
  };
}

export default async function AdminDashboard() {
  let data: Awaited<ReturnType<typeof load>>;
  try {
    data = await load();
  } catch (error) {
    console.error("Erreur dashboard :", error);
    return (
      <div>
        <PageHeader title="Tableau de bord" />
        <p className="text-red-700">Impossible de charger les données. Réessayez dans quelques instants.</p>
      </div>
    );
  }

  const plural = (n: number, one: string, many: string) => `${n} ${n > 1 ? many : one}`;
  const todo = [
    { n: data.pending, href: "/admin/leads", text: plural(data.pending, "demande en attente", "demandes en attente") },
    { n: data.drafts, href: "/admin/properties", text: plural(data.drafts, "bien masqué", "biens masqués") },
    { n: data.unpaidCount, href: "/admin/invoices", text: plural(data.unpaidCount, "facture impayée", "factures impayées") },
  ].filter((t) => t.n > 0);

  return (
    <div>
      <PageHeader title="Tableau de bord">
        <Link href="/admin/properties/new" className="hidden items-center gap-2 rounded-full bg-brand lg:inline-flex px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark">
          <Plus className="h-4 w-4" /> Ajouter un bien
        </Link>
      </PageHeader>

      <section className="mb-4 rounded-2xl bg-ink p-5 text-white">
        <h2 className="text-xl font-bold">{todo.length ? "À traiter" : "Tout est à jour"}</h2>
        {todo.length ? (
          <ul className="mt-2 divide-y divide-white/15">
            {todo.map((t) => (
              <li key={t.href}>
                <Link href={t.href} className="flex h-14 items-center justify-between text-base font-medium">
                  {t.text} <ChevronRight className="h-5 w-5 text-white/60" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-1 text-white/70">Aucune demande en attente.</p>
        )}
      </section>

      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        <KpiCard label="Demandes ce mois" value={data.leadsThisMonth} />
        <KpiCard label="Biens publiés" value={data.published} hint={`${data.drafts} non publié${data.drafts > 1 ? "s" : ""}`} />
        <KpiCard label="Agences actives" value={data.agencies} />
        <KpiCard label="Factures impayées" value={formatPrice(data.unpaidTotal)} />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel title="Demandes reçues sur 6 mois" className="lg:col-span-2">
          <ColumnChart data={data.months} />
        </Panel>
        <Panel title="Suivi des demandes">
          <BarList data={data.statuses} empty="Aucune demande pour le moment." />
        </Panel>
        <Panel title="Dernières demandes" className="lg:col-span-3">
          {data.latest.length === 0 ? (
            <Empty text="Aucune demande pour le moment." />
          ) : (
            <ul className="divide-y divide-zinc-100">
              {data.latest.map((l) => (
                <li key={l.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-ink">{l.clientName}</p>
                    <p className="truncate text-muted">{l.property?.title ?? "Bien supprimé"}</p>
                  </div>
                  <div className="flex-shrink-0 text-right">
                    <p className="font-medium text-ink">{STATUS[l.status]}</p>
                    <p className="text-xs text-muted">{l.createdAt.toLocaleDateString("fr-FR")}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
          <Link href="/admin/leads" className="mt-3 inline-block text-sm font-semibold text-brand">Voir toutes les demandes →</Link>
        </Panel>
      </div>
    </div>
  );
}
