"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { countryCodes } from "@/lib/countryCodes";

interface ContactFormProps {
  propertyId: string;
}

const today = () => new Date().toLocaleDateString("en-CA");

export function ContactForm({ propertyId }: ContactFormProps) {
  const [success, setSuccess] = useState(false);
  const [selectedCode, setSelectedCode] = useState("+229");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guestName, setGuestName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email && !phone) {
      toast.error("Veuillez renseigner au moins un email ou un téléphone.");
      return;
    }
    if (checkIn && checkOut && checkOut <= checkIn) {
      toast.error("La date de départ doit suivre la date d’arrivée.");
      return;
    }
    setIsSubmitting(true);
    try {
      const payload = {
        propertyId,
        clientName: guestName,
        clientEmail: email || undefined,
        clientPhone: phone ? `${selectedCode} ${phone}` : undefined,
        checkIn,
        checkOut,
        website,
        message,
      };
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        const error = await response.json().catch(() => null);
        throw new Error(error?.error || "La demande n’a pas été envoyée. Réessayez.");
      }
      setSuccess(true);
      setGuestName("");
      setEmail("");
      setPhone("");
      setSelectedCode("+229");
      setCheckIn("");
      setCheckOut("");
      setMessage("");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Une erreur est survenue."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="bg-green-50 rounded-2xl p-6 text-center space-y-3">
        <div className="mx-auto w-12 h-12 bg-green-500 rounded-full flex items-center justify-center">
          <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h3 className="text-lg font-semibold text-green-800">Demande envoyée !</h3>
        <p className="text-sm text-green-700">Ce n’est pas encore une réservation : l’établissement doit la confirmer avec vous.</p>
        <button
          type="button"
          onClick={() => setSuccess(false)}
          className="text-green-700 underline text-sm hover:text-green-900"
        >
          Envoyer une autre demande
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="c-name" className="block text-sm font-medium text-gray-700 mb-1">Nom complet *</label>
        <Input id="c-name" autoComplete="name" value={guestName} onChange={(e) => setGuestName(e.target.value)} placeholder="Votre nom" maxLength={80} required />
      </div>

      <div>
        <label htmlFor="c-email" className="block text-sm font-medium text-gray-700 mb-1">
          E-mail <span className="text-muted">(optionnel)</span>
        </label>
        <Input id="c-email" autoComplete="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="votre@email.com" />
      </div>

      {/* Téléphone avec indicatif séparé et pleine largeur */}
      <div>
        <label htmlFor="c-phone" className="block text-sm font-medium text-gray-700 mb-1">
          Téléphone <span className="text-muted">(optionnel)</span>
        </label>
        <select
          aria-label="Indicatif du pays"
          value={selectedCode}
          onChange={(e) => setSelectedCode(e.target.value)}
          className="w-full h-10 rounded-full border border-gray-300 bg-white px-4 text-sm text-gray-700 mb-2 outline-none focus:border-brand focus:ring-1 focus:ring-brand/20"
        >
          {countryCodes.map((c) => (
            <option key={c.code} value={c.code}>
              {c.country} ({c.code})
            </option>
          ))}
        </select>
        <Input
          id="c-phone"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="Numéro de téléphone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
        />
      </div>

      <div>
        <p className="block text-sm font-medium text-gray-700 mb-1">Période de séjour souhaitée</p>
        <div className="grid grid-cols-2 gap-2">
          <div><Input aria-label="Date d'arrivée" type="date" min={today()} suppressHydrationWarning value={checkIn} onChange={(e) => setCheckIn(e.target.value)} placeholder="Arrivée" /></div>
          <div><Input aria-label="Date de départ" type="date" min={checkIn || today()} suppressHydrationWarning value={checkOut} onChange={(e) => setCheckOut(e.target.value)} placeholder="Départ" /></div>
        </div>
      </div>

      <div>
        <label htmlFor="c-msg" className="block text-sm font-medium text-gray-700 mb-1">Message (optionnel)</label>
        <textarea
          id="c-msg"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={3}
          maxLength={2000}
          className="w-full rounded-2xl border border-gray-300 px-4 py-2 text-sm text-gray-700 placeholder:text-gray-400 focus:border-brand focus:ring-1 focus:ring-brand/20 outline-none resize-none"
          placeholder="Votre message..."
        />
      </div>

      {/* Piège à robots : invisible et ignoré par les lecteurs d'écran. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 overflow-hidden">
        <label>Site web<input type="text" name="website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} /></label>
      </div>

      <Button type="submit" disabled={isSubmitting} className="w-full" size="lg">
        {isSubmitting ? "Envoi..." : "Envoyer ma demande"}
      </Button>
      <p className="text-xs leading-relaxed text-muted">
        CentralLoc utilise ces informations pour traiter votre demande et les transmettre à l’établissement. Vous pouvez les faire corriger ou effacer : voir la <Link href="/confidentialite" className="font-semibold text-brand underline">politique de confidentialité</Link>.
      </p>
    </form>
  );
}