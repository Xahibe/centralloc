import { PageHeader } from "@/components/admin/PageHeader";
import { InvoiceManager } from "./InvoiceManager";

export const dynamic = "force-dynamic";

export default async function InvoicesPage() {
  try {
    const { prisma } = await import("@/lib/prisma");
    const invoices = await prisma.invoice.findMany({
      include: {
        agency: { select: { name: true } },
        lines: {
          include: {
            location: {
              include: { lead: { select: { leadCode: true } } },
            },
          },
        },
      },
      orderBy: { month: "desc" },
    });
    return (
      <div>
        <PageHeader title="Factures" />
        <InvoiceManager initialInvoices={invoices} />
      </div>
    );
  } catch (error) {
    console.error(error);
    return (
      <div>
        <PageHeader title="Factures" />
        <p className="text-red-500">Impossible de charger les factures.</p>
      </div>
    );
  }
}