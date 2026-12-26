import { Star } from "lucide-react";
import { publicName } from "@/lib/utils";

interface Review {
  id: string;
  rating: number;
  comment: string | null;
  createdAt: Date;
  lead: { clientName: string };
}

export function ReviewList({ reviews }: { reviews: Review[] }) {
  const average = reviews.length ? reviews.reduce((t, r) => t + r.rating, 0) / reviews.length : 0;
  return (
    <section>
      <h2 className="text-xl font-semibold text-gray-900">Avis des clients</h2>
      {reviews.length === 0 ? (
        <p className="mt-2 text-muted">Pas encore d’avis. Seuls les clients qui ont loué ce bien peuvent en laisser un.</p>
      ) : (
        <>
          <p className="mt-1 text-muted">{average.toFixed(1).replace(".", ",")} sur 5, d’après {reviews.length} avis de clients ayant loué ce bien.</p>
          <ul className="mt-4 space-y-3">
            {reviews.map((r) => (
              <li key={r.id} className="rounded-2xl bg-surface p-4">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="flex" role="img" aria-label={`${r.rating} sur 5`}>
                    {[1, 2, 3, 4, 5].map((i) => <Star key={i} aria-hidden className={`h-4 w-4 ${i <= r.rating ? "fill-brand text-brand" : "text-zinc-400"}`} />)}
                  </span>
                  <span className="text-sm font-semibold">{publicName(r.lead.clientName)}</span>
                  <span className="text-sm text-muted">{new Date(r.createdAt).toLocaleDateString("fr-FR", { month: "long", year: "numeric" })}</span>
                </div>
                {r.comment && <p className="mt-2 whitespace-pre-line break-words text-gray-700">{r.comment}</p>}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
