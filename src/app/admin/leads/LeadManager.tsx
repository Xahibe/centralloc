"use client";

import { useState } from "react";
import { AdminTable } from "@/components/AdminTable";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import type { Lead, Location } from "@prisma/client";

type LeadWithRelations = Lead & {
  property: { title: string } | null;
  agency: { name: string };
  location: Location | null;
};

export function LeadManager({ initialLeads }: { initialLeads: LeadWithRelations[] }) {
  const [leads, setLeads] = useState(initialLeads);
  const [selectedLead, setSelectedLead] = useState<LeadWithRelations | null>(null);
  const [rent, setRent] = useState("");
  const [startDate, setStartDate] = useState("");

  const handleMarkRented = async () => {
    if (!selectedLead) return;
    try {
      const res = await fetch(`/api/admin/leads/${selectedLead.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: "RENTED",
          monthlyRent: parseFloat(rent),
          leaseStartDate: startDate,
        }),
      });
      if (!res.ok) throw new Error("Erreur");
      setLeads(prev =>
        prev.map(l =>
          l.id === selectedLead.id ? { ...l, status: "RENTED" as any } : l
        )
      );
      toast.success("Lead marqué comme loué.");
    } catch {
      toast.error("Échec.");
    }
  };

  const columns = [
    { header: "Code", accessor: (l: LeadWithRelations) => l.leadCode },
    { header: "Client", accessor: (l: LeadWithRelations) => l.clientName },
    { header: "Bien", accessor: (l: LeadWithRelations) => l.property?.title || "Bien supprimé" },
    { header: "Agence", accessor: (l: LeadWithRelations) => l.agency.name },
    {
      header: "Statut",
      accessor: (l: LeadWithRelations) => (
        <span
          className={`px-2 py-1 rounded-full text-xs font-medium ${
            l.status === "SENT"
              ? "bg-blue-50 text-blue-700"
              : l.status === "RENTED"
              ? "bg-green-50 text-green-700"
              : "bg-red-50 text-red-700"
          }`}
        >
          {l.status === "SENT" ? "Envoyé" : l.status === "RENTED" ? "Loué" : "Perdu"}
        </span>
      ),
    },
    {
      header: "Actions",
      accessor: (l: LeadWithRelations) => (
        <div className="flex gap-2">
          {l.status === "SENT" && (
            <>
              <Dialog>
                <DialogTrigger asChild>
                  <Button size="sm" variant="outline" onClick={() => setSelectedLead(l)}>
                    Marquer loué
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Marquer comme loué</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <Input
                      type="number"
                      placeholder="Loyer mensuel"
                      value={rent}
                      onChange={(e) => setRent(e.target.value)}
                    />
                    <Input
                      type="date"
                      placeholder="Date de début"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                    />
                    <Button onClick={handleMarkRented}>Confirmer</Button>
                  </div>
                </DialogContent>
              </Dialog>
              <Button
                size="sm"
                variant="ghost"
                onClick={async () => {
                  const res = await fetch(`/api/admin/leads/${l.id}`, {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ status: "LOST" }),
                  });
                  if (!res.ok) {
                    toast.error("Échec.");
                    return;
                  }
                  setLeads(prev =>
                    prev.map(lead => (lead.id === l.id ? { ...lead, status: "LOST" } : lead))
                  );
                  toast.success("Marqué perdu.");
                }}
              >
                Perdu
              </Button>
            </>
          )}
        </div>
      ),
    },
  ];

  return <AdminTable data={leads} columns={columns} />;
}