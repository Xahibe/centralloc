import { MessageCircle, ShieldCheck } from "lucide-react";
import { formatPrice } from "@/lib/utils";

export function EntryCost({ rent, deposit, advance, fee }: { rent: number; deposit: number | null; advance: number | null; fee: number | null }) {
  if (deposit == null && advance == null && fee == null) return null;
  const rows = [
    deposit != null && { label: `Caution (${deposit} mois)`, amount: deposit * rent },
    advance != null && { label: `Avance (${advance} mois)`, amount: advance * rent },
    fee != null && { label: "Frais d’agence", amount: fee },
  ].filter(Boolean) as { label: string; amount: number }[];
  const complete = rows.length === 3;
  return (
    <section>
      <h2 className="mb-3 text-xl font-semibold">Coût d’entrée</h2>
      <dl className="rounded-2xl border border-zinc-200 p-4 text-sm">
        {rows.map((r) => (
          <div key={r.label} className="flex justify-between gap-4 py-1.5">
            <dt className="text-muted">{r.label}</dt>
            <dd className="font-medium">{formatPrice(r.amount)}</dd>
          </div>
        ))}
        <div className="mt-2 flex justify-between gap-4 border-t border-zinc-200 pt-3 text-base font-bold">
          <dt>{complete ? "Total à prévoir" : "Total des montants annoncés"}</dt>
          <dd>{formatPrice(rows.reduce((t, r) => t + r.amount, 0))}</dd>
        </div>
      </dl>
      <p className="mt-2 text-xs text-muted">Montants annoncés par l’agence, à confirmer avant tout paiement.</p>
    </section>
  );
}

export function SanitaryLog({ score, comment, date }: { score: number; comment: string | null; date: Date | null }) {
  return (
    <section className="rounded-2xl border border-zinc-200 p-5">
      <h2 className="flex items-center gap-2 text-xl font-semibold"><ShieldCheck className="h-5 w-5 text-brand" /> Carnet sanitaire</h2>
      <p className="mt-3 text-4xl font-extrabold text-ink">{score}<span className="text-lg text-muted">/5</span></p>
      <div aria-hidden className="mt-2 flex gap-1.5">
        {[1, 2, 3, 4, 5].map((i) => <span key={i} className={`h-2 flex-1 rounded-full ${i <= score ? "bg-brand" : "bg-zinc-200"}`} />)}
      </div>
      <p className="mt-3 text-sm text-muted">{date ? `Contrôle du ${new Date(date).toLocaleDateString("fr-FR")}` : "Date de contrôle non renseignée"}</p>
      {comment && <p className="mt-2 text-sm text-gray-700">{comment}</p>}
    </section>
  );
}

/** Le bouton n'apparaît que si le numéro porte un indicatif (+ ou 00), sinon le lien serait faux. */
export function WhatsAppButton({ phone, title, url }: { phone: string | null; title: string; url: string }) {
  const raw = (phone || "").replace(/[^\d+]/g, "");
  if (!/^(\+|00)\d{8,15}$/.test(raw)) return null;
  const number = raw.replace(/^(\+|00)/, "");
  const text = `Bonjour, je suis intéressé(e) par « ${title} » vu sur CentralLoc : ${url}`;
  return (
    <a href={`https://wa.me/${number}?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer" className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#166534] font-semibold text-white hover:bg-[#14532d]">
      <MessageCircle className="h-5 w-5" /> Écrire sur WhatsApp
    </a>
  );
}
