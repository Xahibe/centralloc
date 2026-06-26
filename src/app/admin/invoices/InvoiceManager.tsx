"use client";

import { useState } from "react";
import { AdminTable } from "@/components/AdminTable";
import { Button } from "@/components/ui/button";
import { InvoiceGenerator } from "@/components/InvoiceGenerator";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import type { Invoice, Agency, CommissionLine, Location, Lead } from "@prisma/client";

type InvoiceFull = Invoice & {
  agency: Pick<Agency, "name">;
  lines: (CommissionLine & {
    location: Location & { lead: Pick<Lead, "leadCode"> };
  })[];
};

export function InvoiceManager({ initialInvoices }: { initialInvoices: InvoiceFull[] }) {
  const [invoices, setInvoices] = useState(initialInvoices);

  const handlePay = async (id: string) => {
    await fetch(`/api/admin/invoices/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "PAID" }),
    });
    setInvoices(prev =>
      prev.map(inv => (inv.id === id ? { ...inv, status: "PAID" } : inv))
    );
    toast.success("Facture marquée payée.");
  };

  const columns = [
    {
      header: "Mois",
      accessor: (inv: InvoiceFull) => new Date(inv.month).toLocaleDateString("fr-FR", { year: "numeric", month: "long" }),
    },
    { header: "Agence", accessor: (inv: InvoiceFull) => inv.agency.name },
    {
      header: "Total",
      accessor: (inv: InvoiceFull) => `${new Intl.NumberFormat("fr-FR").format(inv.totalAmount)} XOF`,
    },
    {
      header: "Statut",
      accessor: (inv: InvoiceFull) => (
        <Badge variant={inv.status === "PAID" ? "success" : "warning"}>
          {inv.status === "PAID" ? "Payée" : "Impayée"}
        </Badge>
      ),
    },
    {
      header: "Actions",
      accessor: (inv: InvoiceFull) =>
        inv.status === "UNPAID" && (
          <Button size="sm" onClick={() => handlePay(inv.id)}>
            Marquer payée
          </Button>
        ),
    },
  ];

  return (
    <div className="space-y-4">
      <InvoiceGenerator />
      <AdminTable data={invoices} columns={columns} />
    </div>
  );
}