import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ReviewForm } from "@/components/ReviewForm";
import { publicName } from "@/lib/utils";

export const dynamic = "force-dynamic";
// Lien personnel : jamais dans un moteur de recherche.
export const metadata: Metadata = { title: "Donner votre avis", robots: { index: false, follow: false }, referrer: "no-referrer" };

export default async function ReviewPage(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const lead = await prisma.lead.findUnique({
    where: { id: params.id },
    select: { id: true, status: true, clientName: true, property: { select: { id: true, title: true } }, review: { select: { id: true } } },
  });
  if (!lead || lead.status !== "RENTED" || !lead.property) notFound();
  return (
    <main className="mx-auto min-h-[60vh] max-w-xl px-4 py-10 sm:px-6 lg:py-16">
      <h1 className="text-balance text-4xl font-extrabold leading-tight tracking-tight">Votre avis</h1>
      <p className="mt-3 text-lg text-muted">{lead.property.title}</p>
      {lead.review ? (
        <div className="mt-8 rounded-2xl bg-surface p-6">
          <p className="font-semibold">Votre avis est enregistré. Merci !</p>
          <Link href={`/property/${lead.property.id}`} className="mt-3 inline-block font-semibold text-brand underline">Voir l’annonce</Link>
        </div>
      ) : (
        <ReviewForm leadId={lead.id} name={publicName(lead.clientName)} propertyId={lead.property.id} />
      )}
    </main>
  );
}
