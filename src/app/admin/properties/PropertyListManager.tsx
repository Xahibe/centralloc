"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { AdminTable } from "@/components/AdminTable";
import { toast } from "sonner";
import { priceOf } from "@/lib/utils";
import { Pencil, Trash2, Plus, Eye, Share2 } from "lucide-react";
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
  const router = useRouter();
  const [properties, setProperties] = useState(initialProperties);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => setProperties(initialProperties), [initialProperties]);

  const togglePublished = async (p: PropertyWithAgency) => {
    const published = !p.published;
    setBusyId(p.id);
    try {
      const res = await fetch(`/api/admin/properties/${p.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ published }),
      });
      if (!res.ok) throw new Error("Erreur");
      setProperties((prev) => prev.map((x) => (x.id === p.id ? { ...x, published } : x)));
      toast.success(published ? "Le bien est visible sur le site." : "Le bien n’est plus visible sur le site.");
      router.refresh();
    } catch {
      toast.error("Rien n’a changé. Vérifiez la connexion et réessayez.");
    } finally {
      setBusyId(null);
    }
  };

  const share = async (p: PropertyWithAgency) => {
    const url = `${window.location.origin}/property/${p.id}`;
    try {
      if (navigator.share) await navigator.share({ title: p.title, url });
      else {
        await navigator.clipboard.writeText(url);
        toast.success("Lien copié.");
      }
    } catch {
      // Partage annulé par l'utilisateur.
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Supprimer définitivement ce bien et ses photos ?")) return;
    try {
      const res = await fetch(`/api/admin/properties/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Erreur");
      setProperties((prev) => prev.filter((p) => p.id !== id));
      toast.success("Bien supprimé.");
      router.refresh();
    } catch {
      toast.error("Échec de la suppression.");
    }
  };

  const publishSwitch = (p: PropertyWithAgency) => (
    <button
      type="button"
      role="switch"
      aria-checked={p.published}
      aria-label={`Visible sur le site : ${p.title}`}
      disabled={busyId === p.id}
      onClick={() => togglePublished(p)}
      className="flex h-11 items-center gap-3 whitespace-nowrap text-sm font-semibold text-ink disabled:opacity-50"
    >
      <span className={`flex h-7 w-12 flex-shrink-0 items-center rounded-full p-1 transition-colors ${p.published ? "bg-success" : "bg-zinc-300"}`}>
        <span className={`h-5 w-5 rounded-full bg-white transition-transform ${p.published ? "translate-x-5" : ""}`} />
      </span>
      {p.published ? "En ligne" : "Masqué"}
    </button>
  );

  const card = (p: PropertyWithAgency) => {
    const price = priceOf(p);
    const action = "flex h-12 items-center justify-center gap-2 rounded-full border border-zinc-300 font-semibold text-ink";
    return (
      <div className="space-y-3">
        <Link href={`/admin/properties/${p.id}`} className="flex gap-4">
          <img src={p.photos[0]?.url || "/no-photo.svg"} alt="" loading="lazy" className="h-24 w-24 flex-shrink-0 rounded-2xl object-cover" />
          <span className="min-w-0">
            <span className="line-clamp-2 text-base font-bold leading-snug text-ink">{p.title}</span>
            <span className="mt-0.5 block truncate text-muted">{p.location}</span>
            <span className="mt-1 block font-semibold text-ink">{price.label}{price.unit && <span className="font-normal text-muted"> / {price.unit}</span>}</span>
          </span>
        </Link>
        <div className="flex items-center justify-between border-t border-zinc-100 pt-2">
          {publishSwitch(p)}
          <button type="button" aria-label={`Supprimer ${p.title}`} onClick={() => handleDelete(p.id)} className="flex h-11 w-11 items-center justify-center rounded-full text-muted">
            <Trash2 className="h-5 w-5" aria-hidden />
          </button>
        </div>
        <div className={`grid gap-2 ${p.published ? "grid-cols-2" : ""}`}>
          <Link href={`/admin/properties/${p.id}`} className={action}><Pencil className="h-4 w-4" aria-hidden /> Modifier</Link>
          {p.published && <button type="button" onClick={() => share(p)} className={action}><Share2 className="h-4 w-4" aria-hidden /> Partager</button>}
        </div>
      </div>
    );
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
      header: "Sur le site",
      accessor: publishSwitch,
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
      <Link href="/admin/properties/new" className="hidden lg:inline-block">
        <Button className="flex items-center gap-2">
          <Plus className="w-4 h-4" /> Ajouter un bien
        </Button>
      </Link>
      <AdminTable data={properties} columns={columns} card={card} emptyMessage="Aucun bien pour le moment." searchPlaceholder="Titre, localité, agence" searchText={(p) => `${p.title} ${p.location} ${p.agency.name}`} />
    </div>
  );
}