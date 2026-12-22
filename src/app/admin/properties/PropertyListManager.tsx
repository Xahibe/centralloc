"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { AdminTable } from "@/components/AdminTable";
import { toast } from "sonner";
import { Pencil, Trash2, Plus, Eye } from "lucide-react";
import type { Property, Photo, Agency } from "@prisma/client";

type PropertyWithAgency = Property & {
  agency: Pick<Agency, "name">;
  photos: Pick<Photo, "url">[];
};

export function PropertyListManager({
  initialProperties,
}: {
  initialProperties: PropertyWithAgency[];
}) {
  const [properties, setProperties] = useState(initialProperties);

  const handleDelete = async (id: string) => {
    if (!confirm("Supprimer définitivement ce bien et ses photos ?")) return;
    try {
      const res = await fetch(`/api/admin/properties/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Erreur");
      setProperties((prev) => prev.filter((p) => p.id !== id));
      toast.success("Bien supprimé.");
    } catch {
      toast.error("Échec de la suppression.");
    }
  };

  const columns = [
    {
      header: "Photo",
      accessor: (p: PropertyWithAgency) => (
        <img
          src={p.photos[0]?.url || "/no-photo.svg"}
          alt={p.title}
          className="w-16 h-16 rounded-2xl object-cover"
        />
      ),
    },
    { header: "Titre", accessor: (p: PropertyWithAgency) => p.title },
    { header: "Agence", accessor: (p: PropertyWithAgency) => p.agency.name },
    {
      header: "Publié",
      accessor: (p: PropertyWithAgency) => (
        <span
          className={`px-2 py-1 rounded-full text-xs font-medium ${
            p.published ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-500"
          }`}
        >
          {p.published ? "Oui" : "Non"}
        </span>
      ),
    },
    {
      header: "Actions",
      accessor: (p: PropertyWithAgency) => (
        <div className="flex gap-2">
          <Link href={`/property/${p.id}`} target="_blank">
            <Button variant="ghost" size="sm" aria-label="Voir la fiche">
              <Eye className="w-4 h-4" />
            </Button>
          </Link>
          <Link href={`/admin/properties/${p.id}`}>
            <Button variant="ghost" size="sm" aria-label="Modifier">
              <Pencil className="w-4 h-4" />
            </Button>
          </Link>
          <Button variant="ghost" size="sm" aria-label="Supprimer" onClick={() => handleDelete(p.id)}>
            <Trash2 className="w-4 h-4 text-red-500" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <Link href="/admin/properties/new">
        <Button className="flex items-center gap-2">
          <Plus className="w-4 h-4" /> Ajouter un bien
        </Button>
      </Link>
      <AdminTable data={properties} columns={columns} emptyMessage="Aucun bien pour le moment." searchPlaceholder="Titre, localité, agence" searchText={(p) => `${p.title} ${p.location} ${p.agency.name}`} />
    </div>
  );
}