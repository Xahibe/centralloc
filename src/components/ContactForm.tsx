"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { leadSchema, type LeadFormData } from "@/lib/validations";
import { RippleButton } from "@/components/RippleButton";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { VisitSlotPicker } from "./VisitSlotPicker";
import { useState } from "react";

interface ContactFormProps {
  propertyId: string;
  agencyId: string;
}

export function ContactForm({ propertyId, agencyId }: ContactFormProps) {
  const [selectedSlotId, setSelectedSlotId] = useState<string>("");
  const [success, setSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<LeadFormData>({
    resolver: zodResolver(leadSchema),
    defaultValues: {
      propertyId,
      agencyId,
      clientName: "",
      clientEmail: "",
      clientPhone: "",
      desiredDates: "",
      message: "",
    },
  });

  const onSubmit = async (data: LeadFormData) => {
    try {
      const payload = { ...data, slotId: selectedSlotId || undefined };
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
      reset();
      setSelectedSlotId("");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Une erreur est survenue."
      );
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Input type="hidden" {...register("propertyId")} />
      <Input type="hidden" {...register("agencyId")} />

      {!success ? (
        <>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nom complet *
            </label>
            <Input {...register("clientName")} placeholder="Votre nom" />
            {errors.clientName && (
              <p className="text-xs text-red-500 mt-1">{errors.clientName.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email *
            </label>
            <Input {...register("clientEmail")} type="email" placeholder="votre@email.com" />
            {errors.clientEmail && (
              <p className="text-xs text-red-500 mt-1">{errors.clientEmail.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Téléphone
            </label>
            <Input {...register("clientPhone")} placeholder="+225 01 02 03 04" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Dates souhaitées
            </label>
            <Input {...register("desiredDates")} placeholder="Ex : 15/07/2026 - 30/07/2026" />
          </div>

          <VisitSlotPicker propertyId={propertyId} onSlotSelect={setSelectedSlotId} />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Message
            </label>
            <textarea
              {...register("message")}
              rows={3}
              className="w-full rounded-2xl border border-gray-300 px-4 py-2 text-sm text-gray-700 placeholder:text-gray-400 focus:border-airbnb focus:ring-1 focus:ring-airbnb/20 outline-none resize-none"
              placeholder="Votre message..."
            />
          </div>

          <RippleButton type="submit" disabled={isSubmitting} className="w-full" size="lg">
            {isSubmitting ? "Envoi..." : "Contacter l'agence"}
          </RippleButton>
        </>
      ) : (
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
            className="mt-4 text-green-700 underline text-sm hover:text-green-900"
          >
            Envoyer une autre demande
          </button>
        </div>
      )}
    </form>
  );
}