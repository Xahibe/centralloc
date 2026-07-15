"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { countryCodes } from "@/lib/countryCodes";

interface ContactFormProps {
  propertyId: string;
  agencyId: string;
}

export function ContactForm({ propertyId, agencyId }: ContactFormProps) {
  const [success, setSuccess] = useState(false);
  const [selectedCode, setSelectedCode] = useState("+225");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guestName, setGuestName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Auto-fermeture du message de succès après 5 secondes
  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => setSuccess(false), 5000);
      return () => clearTimeout(timer);
    }
  }, [success]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email && !phone) {
      toast.error("Veuillez renseigner au moins un email ou un téléphone.");
      return;
    }

    setIsSubmitting(true);

    let desiredDates = "";
    if (checkIn || checkOut) {
      desiredDates = `${checkIn || "?"} → ${checkOut || "?"}`;
    }

    try {
      const payload = {
        propertyId,
        agencyId,
        clientName: guestName,
        clientEmail: email || undefined,
        clientPhone: phone ? `${selectedCode} ${phone}` : undefined,
        desiredDates,
        message,
      };

      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Erreur lors de l'envoi.");
      }
      setSuccess(true);
      // Réinitialiser les champs
      setGuestName("");
      setEmail("");
      setPhone("");
      setSelectedCode("+225");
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
      <div className="bg-green-50 rounded-2xl p-6 text-center space-y-3 animate-in fade-in slide-in-from-top-4">
        <div className="mx-auto w-12 h-12 bg-green-500 rounded-full flex items-center justify-center">
          <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h3 className="text-lg font-semibold text-green-800">Demande envoyée !</h3>
        <p className="text-sm text-green-600">L'agence reviendra vers vous rapidement.</p>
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
      {/* Nom */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Nom complet *
        </label>
        <Input
          value={guestName}
          onChange={(e) => setGuestName(e.target.value)}
          placeholder="Votre nom"
          required
        />
      </div>

      {/* Email (optionnel) */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Email <span className="text-gray-400">(optionnel)</span>
        </label>
        <Input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="votre@email.com"
        />
      </div>

      {/* Téléphone avec indicatif */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Téléphone <span className="text-gray-400">(optionnel)</span>
        </label>
        <div className="flex gap-2">
          <select
            value={selectedCode}
            onChange={(e) => setSelectedCode(e.target.value)}
            className="h-10 rounded-full border border-gray-300 bg-white px-3 text-sm text-gray-700 outline-none focus:border-airbnb focus:ring-1 focus:ring-airbnb/20"
          >
            {countryCodes.map((c) => (
              <option key={c.code} value={c.code}>
                {c.country} ({c.code})
              </option>
            ))}
          </select>
          <div className="flex-1">
            <Input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Numéro de téléphone"
            />
          </div>
        </div>
      </div>

      {/* Période de séjour */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Période de séjour souhaitée
        </label>
        <div className="flex gap-2">
          <div className="flex-1">
            <Input
              type="date"
              value={checkIn}
              onChange={(e) => setCheckIn(e.target.value)}
              placeholder="Arrivée"
            />
          </div>
          <div className="flex-1">
            <Input
              type="date"
              value={checkOut}
              onChange={(e) => setCheckOut(e.target.value)}
              placeholder="Départ"
            />
          </div>
        </div>
      </div>

      {/* Message */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Message (optionnel)
        </label>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={3}
          className="w-full rounded-2xl border border-gray-300 px-4 py-2 text-sm text-gray-700 placeholder:text-gray-400 focus:border-airbnb focus:ring-1 focus:ring-airbnb/20 outline-none resize-none"
          placeholder="Votre message..."
        />
      </div>

      <Button type="submit" disabled={isSubmitting} className="w-full" size="lg">
        {isSubmitting ? "Envoi..." : "Contacter l'agence"}
      </Button>
    </form>
  );
}