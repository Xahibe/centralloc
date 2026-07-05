"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { AdminTable } from "@/components/AdminTable";
import { toast } from "sonner";
import { Pencil, Trash2, Plus } from "lucide-react";
import type { Agency } from "@prisma/client";

interface AgencyManagerProps {
  initialAgencies: Agency[];
}

export function AgencyManager({ initialAgencies }: AgencyManagerProps) {
  const [agencies, setAgencies] = useState<Agency[]>(initialAgencies);
  const [editing, setEditing] = useState<Agency | null>(null);
  const [open, setOpen] = useState(false);

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const data = {
      name: form.get("name") as string,
      contactEmail: form.get("contactEmail") as string,
      leadEmail: form.get("leadEmail") as string,
      phone: form.get("phone") as string || null,
      logoUrl: form.get("logoUrl") as string || null,
      commissionRate: parseFloat(form.get("commissionRate") as string) || 10,
      active: form.get("active") === "on",
      verified: form.get("verified") === "on",
    };

    try {
      const method = editing ? "PUT" : "POST";
      const res = await fetch("/api/admin/agencies", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing ? { id: editing.id, ...data } : data),
      });
      if (!res.ok) throw new Error("Erreur");
      const saved = await res.json();
      if (editing) {
        setAgencies((prev) =>
          prev.map((a) => (a.id === editing.id ? saved : a))
        );
      } else {
        setAgencies((prev) => [saved, ...prev]);
      }
      setOpen(false);
      setEditing(null);
      toast.success(editing ? "Agence modifiée." : "Agence créée.");
    } catch (err) {
      toast.error("Échec de l'opération.");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Supprimer cette agence ?")) return;
    try {
      await fetch(`/api/admin/agencies`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      setAgencies((prev) => prev.filter((a) => a.id !== id));
      toast.success("Agence supprimée.");
    } catch {
      toast.error("Échec de la suppression.");
    }
  };

  const columns = [
    { header: "Nom", accessor: (a: Agency) => a.name },
    { header: "Contact", accessor: (a: Agency) => a.contactEmail },
    { header: "Commission", accessor: (a: Agency) => `${a.commissionRate}%` },
    {
      header: "Statut",
      accessor: (a: Agency) => (
        <span
          className={`px-2 py-1 rounded-full text-xs font-medium ${
            a.active ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-500"
          }`}
        >
          {a.active ? "Actif" : "Inactif"}
        </span>
      ),
    },
    {
      header: "Vérifiée",
      accessor: (a: Agency) =>
        a.verified ? (
          <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-50 text-green-700">
            Oui
          </span>
        ) : (
          <span className="px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-500">
            Non
          </span>
        ),
    },
    {
      header: "Actions",
      accessor: (a: Agency) => (
        <div className="flex gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setEditing(a);
              setOpen(true);
            }}
          >
            <Pencil className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => handleDelete(a.id)}>
            <Trash2 className="w-4 h-4 text-red-500" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button
            onClick={() => setEditing(null)}
            className="flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Ajouter une agence
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editing ? "Modifier l'agence" : "Nouvelle agence"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4">
            <Input name="name" placeholder="Nom" defaultValue={editing?.name} required />
            <Input name="contactEmail" type="email" placeholder="Email de contact" defaultValue={editing?.contactEmail} required />
            <Input name="leadEmail" type="email" placeholder="Email de réception des leads" defaultValue={editing?.leadEmail} required />
            <Input name="phone" placeholder="Téléphone" defaultValue={editing?.phone || ""} />
            <Input name="logoUrl" placeholder="URL du logo" defaultValue={editing?.logoUrl || ""} />
            <Input name="commissionRate" type="number" step="0.1" placeholder="Taux de commission (%)" defaultValue={editing?.commissionRate || 10} />
            <label className="flex items-center gap-2">
              <input type="checkbox" name="active" defaultChecked={editing?.active ?? true} />
              <span className="text-sm">Active</span>
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" name="verified" defaultChecked={editing?.verified ?? false} />
              <span className="text-sm">Vérifiée</span>
            </label>
            <Button type="submit" className="w-full">Enregistrer</Button>
          </form>
        </DialogContent>
      </Dialog>

      <AdminTable data={agencies} columns={columns} />
    </div>
  );
}