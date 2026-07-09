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
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Factures</h1>
        <InvoiceManager initialInvoices={invoices} />
      </div>
    );
  } catch (error) {
    console.error(error);
    return (
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Factures</h1>
        <p className="text-red-500">Impossible de charger les factures.</p>
      </div>
    );
  }
}