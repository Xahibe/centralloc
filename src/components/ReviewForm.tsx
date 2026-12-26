"use client";

import { useState } from "react";
import Link from "next/link";
import { Star } from "lucide-react";
import { Button } from "@/components/ui/button";

const WORDS = ["", "Décevant", "Moyen", "Correct", "Bien", "Très bien"];

export function ReviewForm({ leadId, name, propertyId }: { leadId: string; name: string; propertyId: string }) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [error, setError] = useState("");

  if (state === "done") {
    return (
      <div className="mt-8 rounded-2xl bg-surface p-6" role="status">
        <p className="font-semibold">Votre avis est publié. Merci !</p>
        <Link href={`/property/${propertyId}`} className="mt-3 inline-block font-semibold text-brand underline">Voir l’annonce</Link>
      </div>
    );
  }
  return (
    <form
      className="mt-8 space-y-6"
      onSubmit={async (e) => {
        e.preventDefault();
        if (!rating) return setError("Choisissez une note.");
        setState("busy");
        setError("");
        try {
          const res = await fetch("/api/reviews", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ leadId, rating, comment }) });
          if (!res.ok) throw new Error((await res.json().catch(() => null))?.error || "L’avis n’a pas été envoyé.");
          setState("done");
        } catch (err) {
          setError(err instanceof TypeError ? "Pas de connexion. Réessayez." : (err as Error).message);
          setState("idle");
        }
      }}
    >
      <fieldset>
        <legend className="mb-2 font-semibold">Votre note</legend>
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n} className="cursor-pointer rounded-full p-1.5 focus-within:ring-2 focus-within:ring-brand">
              <input type="radio" name="rating" value={n} checked={rating === n} onChange={() => setRating(n)} className="sr-only" />
              <Star aria-hidden className={`h-8 w-8 ${n <= rating ? "fill-brand text-brand" : "text-zinc-400"}`} />
              <span className="sr-only">{n} sur 5, {WORDS[n]}</span>
            </label>
          ))}
        </div>
        <p className="mt-1 h-5 text-sm text-muted" aria-hidden>{WORDS[rating]}</p>
      </fieldset>
      <label className="block font-semibold">Votre commentaire <span className="font-normal text-muted">(facultatif)</span>
        <textarea value={comment} maxLength={1000} rows={5} onChange={(e) => setComment(e.target.value)} className="mt-2 w-full rounded-2xl border border-zinc-300 px-4 py-3 text-base font-normal outline-none focus:border-brand" />
      </label>
      <p className="text-sm text-muted">Votre avis sera public et signé « {name} ».</p>
      {error && <p role="alert" className="font-semibold text-red-700">{error}</p>}
      <Button type="submit" disabled={state === "busy"} className="h-12 w-full">{state === "busy" ? "Envoi…" : "Publier mon avis"}</Button>
    </form>
  );
}
