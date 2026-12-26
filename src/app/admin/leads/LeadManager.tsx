"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Mail, MessageCircle, Phone } from "lucide-react";
import { AdminTable } from "@/components/AdminTable";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { SHEET } from "@/components/admin/sheet";
import { timeAgo, whatsAppLink } from "@/lib/clientContact";
import { toast } from "sonner";
import type { Lead, Location } from "@prisma/client";

type LeadWithRelations = Lead & {
  property: { title: string; pricePerMonth: number | null; pricePerNight: number | null } | null;
  agency: { name: string };
  location: Location | null;
};

const STATUS = {
  SENT: { label: "En attente", look: "bg-blue-50 text-blue-700" },
  RENTED: { label: "Loué", look: "bg-green-50 text-green-700" },
  LOST: { label: "Perdu", look: "bg-red-50 text-red-700" },
};

const today = () => new Date().toLocaleDateString("en-CA");
const nightsBetween = (a: string, b: string) => (a && b ? Math.round((Date.parse(b) - Date.parse(a)) / 86400000) : 0);
/** Dates de la demande (« 02/01/2027 → 05/01/2027 » ou « 2027-01-02 → … »), au format des champs date. */
const askedDates = (s: string | null) =>
  (s || "").split("→").map((d) => {
    const t = d.trim();
    const fr = t.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
    return fr ? `${fr[3]}-${fr[2]}-${fr[1]}` : /^\d{4}-\d{2}-\d{2}$/.test(t) ? t : "";
  });
const money = (n: number) => `${new Intl.NumberFormat("fr-FR").format(n)} F CFA`;
const rentedText = (l: Location) =>
  l.stayTotal != null
    ? `du ${frDay(l.leaseStartDate)} au ${frDay(l.leaseEndDate!)}, ${money(l.stayTotal)}`
    : `depuis le ${frDay(l.leaseStartDate)}, ${money(l.monthlyRent)} par mois`;
const frDay = (d: Date | string) => new Date(d).toLocaleDateString("fr-FR", { timeZone: "UTC" });

export function LeadManager({ initialLeads }: { initialLeads: LeadWithRelations[] }) {
  const router = useRouter();
  const [leads, setLeads] = useState(initialLeads);
  const [renting, setRenting] = useState<LeadWithRelations | null>(null);
  const [rent, setRent] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [stay, setStay] = useState(false);
  const [busy, setBusy] = useState(false);
  const [filter, setFilter] = useState("");

  // Les nouvelles demandes arrivent quand la page se recharge en arrière-plan.
  useEffect(() => setLeads(initialLeads), [initialLeads]);

  /** Passe d'un mode à l'autre et propose un montant, toujours modifiable. */
  const choose = (l: LeadWithRelations, nightly: boolean, from: string, to: string) => {
    const nights = nightsBetween(from, to);
    const price = nightly ? (l.property?.pricePerNight || 0) * Math.max(0, nights) : l.property?.pricePerMonth || 0;
    setStay(nightly);
    setStartDate(from);
    setEndDate(to);
    setRent(price ? String(price) : "");
  };
  const nights = nightsBetween(startDate, endDate);

  const openRent = (l: LeadWithRelations) => {
    const nightly = !!l.property?.pricePerNight && !l.property.pricePerMonth;
    const [from, to] = askedDates(l.desiredDates);
    choose(l, nightly, from || today(), to || "");
    setRenting(l);
  };

  const update = async (lead: LeadWithRelations, body: { status: "RENTED" | "LOST"; monthlyRent?: number; stayTotal?: number; leaseStartDate?: string; leaseEndDate?: string }) => {
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/leads/${lead.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error((await res.json().catch(() => null))?.error);
      setLeads((prev) => prev.map((l) => (l.id === lead.id ? { ...l, status: body.status } : l)));
      setRenting(null);
      toast.success(body.status === "RENTED" ? "Demande marquée louée." : "Demande marquée perdue.");
      router.refresh();
    } catch (error) {
      toast.error((error instanceof Error && error.message !== "Failed to fetch" && error.message) || "Rien n’a été enregistré. Vérifiez la connexion et réessayez.");
    } finally {
      setBusy(false);
    }
  };

  const markLost = (l: LeadWithRelations) => {
    if (confirm(`Marquer la demande de ${l.clientName} comme perdue ? Ce choix est définitif.`)) update(l, { status: "LOST" });
  };

  // Lien personnel que l'administrateur envoie lui-même au client.
  const reviewLink = (l: LeadWithRelations) => `${window.location.origin}/avis/${l.id}`;
  const copyReviewLink = async (l: LeadWithRelations) => {
    try {
      await navigator.clipboard.writeText(reviewLink(l));
      toast.success("Lien d’avis copié. Envoyez-le au client.");
    } catch {
      prompt("Copiez ce lien et envoyez-le au client :", reviewLink(l));
    }
  };
  const canReview = (l: LeadWithRelations) => l.status === "RENTED" && !!l.property;

  const badge = (l: LeadWithRelations) => (
    <span className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS[l.status].look}`}>{STATUS[l.status].label}</span>
  );

  const card = (l: LeadWithRelations) => {
    const title = l.property?.title || "Bien supprimé";
    const whatsapp = whatsAppLink(l.clientPhone, `Bonjour ${l.clientName}, je vous écris au sujet de votre demande sur CentralLoc : « ${title} ».`);
    const contact = "flex h-12 flex-1 items-center justify-center gap-2 rounded-full border border-zinc-300 font-semibold text-ink";
    return (
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="break-words text-lg font-bold leading-tight text-ink">{l.clientName}</p>
            <p className="mt-0.5 text-muted" suppressHydrationWarning>{timeAgo(l.createdAt)}</p>
          </div>
          {badge(l)}
        </div>
        <p className="text-ink">{title}<span className="block text-muted">{l.agency.name}</span></p>
        {l.desiredDates && <p><span className="text-muted">Dates : </span>{l.desiredDates}</p>}
        {l.location && <p><span className="text-muted">{l.location.stayTotal != null ? "Séjour : " : "Bail : "}</span>{rentedText(l.location)}</p>}
        {l.message && <p className="whitespace-pre-line break-words rounded-xl bg-surface p-3 text-ink">{l.message}</p>}
        {(l.clientPhone || l.clientEmail) && (
          <div className="flex gap-2">
            {l.clientPhone && <a href={`tel:${l.clientPhone.replace(/\s/g, "")}`} className={contact}><Phone className="h-4 w-4" aria-hidden /> Appeler</a>}
            {whatsapp && <a href={whatsapp} target="_blank" rel="noopener noreferrer" className={contact}><MessageCircle className="h-4 w-4" aria-hidden /> WhatsApp</a>}
            {l.clientEmail && !whatsapp && <a href={`mailto:${l.clientEmail}`} className={contact}><Mail className="h-4 w-4" aria-hidden /> E-mail</a>}
          </div>
        )}
        {l.clientEmail && whatsapp && <a href={`mailto:${l.clientEmail}`} className="block break-all py-1 font-medium text-brand">{l.clientEmail}</a>}
        {l.status === "SENT" && (
          <div className="flex gap-2 border-t border-zinc-100 pt-3">
            <Button className="h-12 flex-1 shadow-none" disabled={busy} onClick={() => openRent(l)}>Marquer loué</Button>
            <Button variant="ghost" className="h-12 px-6" disabled={busy} onClick={() => markLost(l)}>Perdu</Button>
          </div>
        )}
        {canReview(l) && <Button variant="outline" className="h-12 w-full" onClick={() => copyReviewLink(l)}>Copier le lien d’avis</Button>}
        <p className="text-xs text-muted">{l.leadCode}</p>
      </div>
    );
  };

  const columns = [
    { header: "Code", accessor: (l: LeadWithRelations) => <span className="whitespace-nowrap">{l.leadCode}</span> },
    {
      header: "Client",
      accessor: (l: LeadWithRelations) => (
        <div>
          <p className="font-medium">{l.clientName}</p>
          {l.clientPhone && <a href={`tel:${l.clientPhone.replace(/\s/g, "")}`} className="block text-brand">{l.clientPhone}</a>}
          {l.clientEmail && <a href={`mailto:${l.clientEmail}`} className="block break-all text-brand">{l.clientEmail}</a>}
        </div>
      ),
    },
    { header: "Bien", accessor: (l: LeadWithRelations) => <>{l.property?.title || "Bien supprimé"}<span className="block text-muted">{l.agency.name}</span></> },
    {
      header: "Message",
      accessor: (l: LeadWithRelations) => (
        <div className="max-w-xs whitespace-pre-line break-words">
          {l.desiredDates && <p className="text-muted">{l.desiredDates}</p>}
          {l.message || (!l.desiredDates && "–")}
        </div>
      ),
    },
    { header: "Statut", accessor: (l: LeadWithRelations) => <>{badge(l)}{l.location && <span className="mt-1 block text-xs text-muted">{rentedText(l.location)}</span>}</> },
    {
      header: "Actions",
      accessor: (l: LeadWithRelations) =>
        canReview(l) ? (
          <Button size="sm" variant="outline" onClick={() => copyReviewLink(l)}>Copier le lien d’avis</Button>
        ) : l.status === "SENT" && (
          <div className="flex gap-2">
            <Button size="sm" variant="outline" disabled={busy} onClick={() => openRent(l)}>Marquer loué</Button>
            <Button size="sm" variant="ghost" disabled={busy} onClick={() => markLost(l)}>Perdu</Button>
          </div>
        ),
    },
  ];

  const filters = [
    { value: "", label: "Toutes" },
    { value: "SENT", label: "En attente" },
    { value: "RENTED", label: "Louées" },
    { value: "LOST", label: "Perdues" },
  ];
  const visible = filter ? leads.filter((l) => l.status === filter) : leads;

  return (
    <div className="space-y-3">
      <div className="flex gap-2 overflow-x-auto" role="group" aria-label="Filtrer par statut">
        {filters.map((f) => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            aria-pressed={filter === f.value}
            className={`h-11 flex-shrink-0 rounded-full border px-4 text-sm font-medium ${filter === f.value ? "border-brand bg-brand text-white" : "border-gray-300 bg-white"}`}
          >
            {f.label} ({f.value ? leads.filter((l) => l.status === f.value).length : leads.length})
          </button>
        ))}
      </div>
      <AdminTable
        data={visible}
        columns={columns}
        card={card}
        emptyMessage="Aucune demande."
        searchPlaceholder="Client, code, bien, agence"
        searchText={(l) => `${l.clientName} ${l.leadCode} ${l.property?.title ?? ""} ${l.agency.name} ${l.clientEmail} ${l.clientPhone ?? ""}`}
      />

      <Dialog open={!!renting} onOpenChange={(open) => !open && setRenting(null)}>
        <DialogContent className={SHEET} aria-describedby={undefined}>
          <DialogHeader className="text-left">
            <DialogTitle className="pr-8 text-xl font-bold">Marquer loué</DialogTitle>
            <p className="text-sm text-muted">{renting?.clientName} · {renting?.property?.title}</p>
          </DialogHeader>
          <div role="group" aria-label="Type de location" className="grid grid-cols-2 gap-2">
            {[[true, "Séjour à la nuit"], [false, "Location au mois"]].map(([v, label]) => (
              <button key={String(v)} type="button" aria-pressed={stay === v} onClick={() => renting && choose(renting, v as boolean, startDate, endDate)}
                className={`h-12 rounded-xl border text-sm font-semibold ${stay === v ? "border-ink bg-ink text-white" : "border-zinc-300"}`}>{label}</button>
            ))}
          </div>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (!renting) return;
              if (stay && nights < 1) return void toast.error("Le départ doit suivre l’arrivée.");
              update(renting, stay
                ? { status: "RENTED", stayTotal: parseFloat(rent), leaseStartDate: startDate, leaseEndDate: endDate }
                : { status: "RENTED", monthlyRent: parseFloat(rent), leaseStartDate: startDate });
            }}
          >
            <div className={stay ? "grid grid-cols-2 gap-3" : ""}>
              <label className="block min-w-0 text-sm font-medium">
                {stay ? "Arrivée" : "Début du bail"}
                <Input type="date" required value={startDate} onChange={(e) => (stay && renting ? choose(renting, true, e.target.value, endDate) : setStartDate(e.target.value))} className="mt-1 h-12 px-3 text-base" />
              </label>
              {stay && (
                <label className="block min-w-0 text-sm font-medium">
                  Départ
                  <Input type="date" required min={startDate || undefined} value={endDate} onChange={(e) => renting && choose(renting, true, startDate, e.target.value)} className="mt-1 h-12 px-3 text-base" />
                </label>
              )}
            </div>
            <label className="block text-sm font-medium">
              {stay ? "Montant total du séjour (F CFA)" : "Loyer mensuel (F CFA)"}
              <Input type="number" inputMode="numeric" min={1} required value={rent} onChange={(e) => setRent(e.target.value)} className="mt-1 h-12 text-base" />
            </label>
            {stay && nights > 0 && (
              <p className="text-sm text-muted">{nights} nuit{nights > 1 ? "s" : ""}. Ces dates seront barrées sur l’annonce.</p>
            )}
            <Button type="submit" className="h-12 w-full shadow-none" disabled={busy}>{busy ? "Enregistrement…" : "Confirmer"}</Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
