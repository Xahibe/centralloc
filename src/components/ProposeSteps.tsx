"use client";

import { useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { CONTACT_EMAIL } from "@/lib/contact";
import { PROPERTY_TYPES } from "@/lib/propertyLabels";

const STEPS = ["Activité", "Biens", "Contact", "Envoi"];
const KINDS = ["Hôtel", "Appart’hôtel ou résidence", "Agence immobilière"];
const field = "h-12 w-full rounded-xl border border-zinc-300 bg-white px-4 text-base text-ink outline-none focus:border-brand";

/** Rien n'est enregistré : la dernière étape ouvre un e-mail déjà rédigé. */
export function ProposeSteps() {
  const [step, setStep] = useState(0);
  const [kind, setKind] = useState("");
  const [types, setTypes] = useState<string[]>([]);
  const [data, setData] = useState({ city: "", count: "", business: "", person: "", phone: "" });
  const ok = [!!kind, types.length > 0 && !!data.city.trim(), !!data.business.trim() && !!data.person.trim(), true][step];
  const summary: [string, string][] = [
    ["Activité", kind],
    ["Établissement", data.business],
    ["Ville", data.city],
    ["Types de biens", types.map((t) => PROPERTY_TYPES[t]).join(", ")],
    ["Nombre de biens", data.count],
    ["Contact", data.person],
    ["Téléphone", data.phone],
  ];
  const mail = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`Proposer des biens : ${data.business}`)}&body=${encodeURIComponent(summary.filter(([, v]) => v).map(([k, v]) => `${k} : ${v}`).join("\n"))}`;
  const choice = (on: boolean) => `flex min-h-14 items-center justify-between gap-3 rounded-xl border-2 px-4 text-left font-semibold ${on ? "border-brand bg-[#FFEDD5]" : "border-transparent bg-white hover:border-zinc-300"}`;
  const input = (name: keyof typeof data, label: string, extra: object = {}) => (
    <label className="block"><span className="mb-1.5 block text-sm font-semibold">{label}</span>
      <input value={data[name]} onChange={(e) => setData({ ...data, [name]: e.target.value })} className={field} {...extra} /></label>
  );

  return (
    <form
      onSubmit={(e) => { e.preventDefault(); if (ok && step < 3) setStep(step + 1); }}
      className="flex min-h-[30rem] min-w-0 flex-col rounded-3xl bg-surface p-5 sm:p-8"
    >
      <ol className="grid grid-cols-4 gap-2">
        {STEPS.map((s, i) => (
          <li key={s} aria-current={i === step ? "step" : undefined} className={`border-t-4 pt-2 text-xs transition-colors duration-300 font-semibold sm:text-sm ${i <= step ? "border-brand text-ink" : "border-zinc-300 text-muted"}`}>
            <span className="block text-brand">0{i + 1}</span>{s}
          </li>
        ))}
      </ol>
      <div key={step} className="step-in flex-1 py-8">
        {step === 0 && (<fieldset><legend className="mb-5 text-3xl font-extrabold tracking-tight">Que gérez-vous ?</legend><div className="grid gap-3">{KINDS.map((k) => <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)} className={choice(kind === k)}>{k}{kind === k && <Check className="h-5 w-5 text-brand" />}</button>)}</div></fieldset>)}
        {step === 1 && (<div className="space-y-5"><h2 className="text-3xl font-extrabold tracking-tight">Quels biens, et où ?</h2><div className="grid grid-cols-2 gap-3">{Object.entries(PROPERTY_TYPES).map(([v, l]) => { const on = types.includes(v); return <button key={v} type="button" aria-pressed={on} onClick={() => setTypes(on ? types.filter((t) => t !== v) : [...types, v])} className={choice(on)}>{l}{on && <Check className="h-5 w-5 flex-shrink-0 text-brand" />}</button>; })}</div>{input("city", "Ville", { placeholder: "Cotonou", autoComplete: "address-level2" })}{input("count", "Nombre de biens (facultatif)", { inputMode: "numeric" })}</div>)}
        {step === 2 && (<div className="space-y-5"><h2 className="text-3xl font-extrabold tracking-tight">Qui devons-nous rappeler ?</h2>{input("business", "Nom de l’établissement", { autoComplete: "organization" })}{input("person", "Votre nom", { autoComplete: "name" })}{input("phone", "Téléphone avec indicatif (facultatif)", { type: "tel", autoComplete: "tel", placeholder: "+229" })}</div>)}
        {step === 3 && (<div><h2 className="mb-4 text-3xl font-extrabold tracking-tight">Tout est juste ?</h2><dl>{summary.filter(([, v]) => v).map(([k, v]) => <div key={k} className="flex justify-between gap-4 border-b border-zinc-300 py-3 text-sm sm:text-base"><dt className="text-muted">{k}</dt><dd className="min-w-0 break-words text-right font-semibold">{v}</dd></div>)}</dl><p className="mt-4 text-sm text-muted">Votre messagerie s’ouvrira avec ce texte. Rien n’est enregistré ici.</p></div>)}
      </div>
      <div className="flex items-center justify-between gap-3">
        {step > 0 ? <button type="button" onClick={() => setStep(step - 1)} className="h-12 px-2 font-semibold">Retour</button> : <span className="text-sm text-muted">Étape 1 sur 4</span>}
        {step < 3 ? (
          <button type="submit" disabled={!ok} className="flex h-14 items-center gap-3 rounded-full bg-ink pl-6 pr-2 font-semibold text-white disabled:bg-zinc-300 disabled:text-zinc-600">Continuer <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-ink"><ArrowRight className="h-5 w-5" /></span></button>
        ) : (
          <a href={mail} className="flex h-14 items-center gap-3 rounded-full bg-brand pl-6 pr-2 font-semibold text-white hover:bg-brand-dark">Ouvrir l’e-mail <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-ink"><ArrowRight className="h-5 w-5" /></span></a>
        )}
      </div>
    </form>
  );
}
