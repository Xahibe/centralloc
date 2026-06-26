import { prisma } from "@/lib/prisma";
import { InvoiceManager } from "./InvoiceManager";

export const dynamic = "force-dynamic";

export default async function InvoicesPage() {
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
}