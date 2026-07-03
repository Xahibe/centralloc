"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { propertySchema } from "@/lib/validations";
import { z } from "zod";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FileUpload } from "@/components/FileUpload";
import dynamic from "next/dynamic";

const MapPicker = dynamic(
  () => import("@/components/MapPicker").then((mod) => mod.MapPicker),
  { ssr: false }
);
import { Calendar } from "@/components/ui/calendar";
import { toast } from "sonner";
import { fr } from "date-fns/locale";
import type { Agency } from "@prisma/client";

type PropertyFormData = z.infer<typeof propertySchema>;

interface PropertyFormProps {
  initialData?: any;
  agencies: Pick<Agency, "id" | "name">[];
}

export function PropertyForm({ initialData, agencies }: PropertyFormProps) {
  const router = useRouter();
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [unavailableDates, setUnavailableDates] = useState<Date[]>(
    initialData?.availability?.map((a: any) => new Date(a.date)) || []
  );
  const [selectedDates, setSelectedDates] = useState<Date[]>([]);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<PropertyFormData>({
    resolver: zodResolver(propertySchema),
    defaultValues: {
      agencyId: initialData?.agencyId || "",
      title: initialData?.title || "",
      description: initialData?.description || "",
      type: initialData?.type || "APARTMENT",
      location: initialData?.location || "",
      address: initialData?.address || "",
      latitude: initialData?.latitude || undefined,
      longitude: initialData?.longitude || undefined,
      area: initialData?.area || undefined,
      bedrooms: initialData?.bedrooms || undefined,
      bathrooms: initialData?.bathrooms || undefined,
      amenities: initialData?.amenities || [],
      pricePerNight: initialData?.pricePerNight || undefined,
      pricePerMonth: initialData?.pricePerMonth || 0,
      sanitaryScore: initialData?.sanitaryScore || 3,
      sanitaryComment: initialData?.sanitaryComment || "",
      sanitaryControlDate: initialData?.sanitaryControlDate
        ? new Date(initialData.sanitaryControlDate).toISOString().slice(0, 10)
        : "",
      published: initialData?.published ?? false,
    },
  });

 const handleFormSubmit = async (data: PropertyFormData) => {
  try {
    const formData = new FormData();
    
    // Ajoute toutes les données du formulaire dans FormData
    Object.entries(data).forEach(([key, value]) => {
      if (Array.isArray(value)) {
        value.forEach((v) => formData.append(key, v));
      } else if (value !== undefined && value !== null) {
        formData.append(key, String(value));
      }
    });

    // Ajoute les fichiers glissés (s'ils existent)
    uploadedFiles.forEach((file) => {
      formData.append("photos", file);
    });

    // Ajoute les dates d'indisponibilité
    unavailableDates.forEach((date) => {
      formData.append("unavailableDates", date.toISOString());
    });

    const method = initialData ? "PUT" : "POST";
    const url = initialData
      ? `/api/admin/properties/${initialData.id}`
      : "/api/admin/properties";

    const res = await fetch(url, {
      method,
      body: formData,
    });

    if (!res.ok) throw new Error("Erreur");
    toast.success(initialData ? "Bien modifié." : "Bien créé.");
    router.push("/admin/properties");
    router.refresh();
  } catch {
    toast.error("Échec de l'opération.");
  }
};

  const handleCoordinatesChange = (lat: number, lng: number) => {
    setValue("latitude", lat);
    setValue("longitude", lng);
  };

  const toggleDate = (date: Date) => {
    if (unavailableDates.some(d => d.toDateString() === date.toDateString())) {
      setUnavailableDates(prev => prev.filter(d => d.toDateString() !== date.toDateString()));
    } else {
      setUnavailableDates(prev => [...prev, date]);
    }
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6 bg-white rounded-3xl shadow-sm border p-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Agence</label>
          <select {...register("agencyId")} className="w-full h-10 rounded-full border border-gray-300 px-4 text-sm">
            <option value="">Sélectionner...</option>
            {agencies.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Titre</label>
          <Input {...register("title")} placeholder="Titre" />
        </div>
        {/* Répéter pour les champs : type, location, address, area, bedrooms, bathrooms, pricePerNight, pricePerMonth, sanitaryScore, etc. */}
        {/* Par souci de concision, nous ajoutons les champs essentiels */}
        <div>
          <label className="block text-sm font-medium mb-1">Type</label>
          <select {...register("type")} className="w-full h-10 rounded-full border border-gray-300 px-4 text-sm">
            <option value="APARTMENT">Appartement</option>
            <option value="HOUSE">Maison</option>
            <option value="HOTEL_ROOM">Chambre d'hôtel</option>
            <option value="VILLA">Villa</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Localité</label>
          <Input {...register("location")} />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Prix/mois</label>
          <Input type="number" {...register("pricePerMonth", { valueAsNumber: true })} />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Note sanitaire</label>
          <Input type="number" min={1} max={5} {...register("sanitaryScore", { valueAsNumber: true })} />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Description</label>
        <textarea
          {...register("description")}
          rows={4}
          className="w-full rounded-2xl border border-gray-300 px-4 py-2 text-sm"
        />
      </div>

      {/* Amenities multi-select */}
      <div>
        <label className="block text-sm font-medium mb-1">Équipements</label>
        <div className="flex flex-wrap gap-4">
          {["WiFi", "AC", "Parking", "Cuisine", "Piscine", "Gym", "Petit-déjeuner", "Jardin", "Terrasse"].map(a => (
            <label key={a} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                value={a}
                defaultChecked={initialData?.amenities?.includes(a)}
                onChange={(e) => {
                  const current = watch("amenities") || [];
                  if (e.target.checked) {
                    setValue("amenities", [...current, a]);
                  } else {
                    setValue("amenities", current.filter((x: string) => x !== a));
                  }
                }}
              />
              {a}
            </label>
          ))}
        </div>
      </div>

      {/* Upload images */}
      <div>
        <label className="block text-sm font-medium mb-1">Photos</label>
        <FileUpload
          onUpload={(files) => setUploadedFiles(prev => [...prev, ...files])}
          existingFiles={initialData?.photos?.map((p: any) => ({ url: p.url, id: p.id })) || []}
        />
      </div>

      {/* Map */}
      <div>
        <label className="block text-sm font-medium mb-1">Localisation sur la carte</label>
        <MapPicker
          initialLat={initialData?.latitude || 5.36}
          initialLng={initialData?.longitude || -4.01}
          onCoordinatesChange={handleCoordinatesChange}
        />
      </div>

      {/* Calendrier disponibilités (simplifié) */}
      <div>
        <label className="block text-sm font-medium mb-1">Jours indisponibles</label>
        <Calendar
          mode="multiple"
          selected={unavailableDates}
          onDayClick={(day) => toggleDate(day)}
          locale={fr}
          className="rounded-2xl border"
        />
      </div>

      <div className="flex items-center gap-4">
        <label className="flex items-center gap-2">
          <input type="checkbox" {...register("published")} />
          <span className="text-sm">Publier</span>
        </label>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Enregistrement..." : "Enregistrer"}
        </Button>
      </div>
    </form>
  );
}