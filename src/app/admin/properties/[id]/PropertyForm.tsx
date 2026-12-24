"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { propertySchema } from "@/lib/validations";
import { z } from "zod";
import { useState } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FileUpload } from "@/components/FileUpload";
import { Calendar } from "@/components/ui/calendar";
import { toast } from "sonner";
import { fr } from "date-fns/locale";
import { Progress } from "@/components/ui/progress";

const MapPicker = dynamic(
  () => import("@/components/MapPicker").then((mod) => mod.MapPicker),
  { ssr: false }
);

type PropertyFormData = z.infer<typeof propertySchema>;

interface Agency {
  id: string;
  name: string;
}

interface PropertyFormProps {
  initialData?: any;
  agencies: Agency[];
}

const toNumber = (v: unknown) => (v === "" || v === null || v === undefined ? undefined : Number(v));

const steps = [
  { title: "Localisation & Caractéristiques", fields: ["location", "type", "bedrooms", "bathrooms", "area", "amenities"] },
  { title: "Photos & Prix", fields: ["pricePerNight", "pricePerMonth", "photos"] },
  { title: "Disponibilités & Publication", fields: ["availableDates", "published"] },
];

export function PropertyForm({ initialData, agencies }: PropertyFormProps) {
  const router = useRouter();
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [unavailableDates, setUnavailableDates] = useState<Date[]>(
    initialData?.availability?.map((a: any) => new Date(a.date)) || []
  );
  const [currentStep, setCurrentStep] = useState(0);
  const [geoLoading, setGeoLoading] = useState(false);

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
      pricePerMonth: initialData?.pricePerMonth || undefined,
      depositMonths: initialData?.depositMonths ?? undefined,
      advanceMonths: initialData?.advanceMonths ?? undefined,
      agencyFee: initialData?.agencyFee ?? undefined,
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

      Object.entries(data).forEach(([key, value]) => {
        if (Array.isArray(value)) {
          value.forEach((v) => formData.append(key, v));
        } else if (value !== undefined && value !== null) {
          formData.append(key, String(value));
        }
      });

      uploadedFiles.forEach((file) => {
        formData.append("photos", file);
      });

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

      const responseData = await res.json();

      if (!res.ok) {
        throw new Error(responseData.error || "Erreur inconnue");
      }

      toast.success(initialData ? "Bien modifié." : "Bien créé.");
      router.push("/admin/properties");
      router.refresh();
    } catch (error: any) {
      toast.error(error.message || "Échec de l'opération.");
    }
  };

  const handleGeocode = async () => {
    const address = watch("address");
    if (!address) {
      toast.error("Veuillez d'abord saisir une adresse.");
      return;
    }
    setGeoLoading(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&limit=1`
      );
      const data = await res.json();
      if (data && data.length > 0) {
        const { lat, lon } = data[0];
        setValue("latitude", parseFloat(lat));
        setValue("longitude", parseFloat(lon));
        toast.success("Coordonnées géocodées avec succès.");
      } else {
        toast.error("Aucune coordonnée trouvée pour cette adresse.");
      }
    } catch {
      toast.error("Erreur lors du géocodage.");
    } finally {
      setGeoLoading(false);
    }
  };

  const nextStep = () => setCurrentStep((prev) => Math.min(prev + 1, steps.length - 1));
  const prevStep = () => setCurrentStep((prev) => Math.max(prev - 1, 0));

  const progress = ((currentStep + 1) / steps.length) * 100;

  return (
    <form
      onSubmit={handleSubmit(handleFormSubmit, (invalid) =>
        toast.error(Object.values(invalid).map((e: any) => e?.message).filter(Boolean).join(" · ") || "Vérifiez les champs.")
      )}
      className="space-y-6 bg-white rounded-2xl border border-zinc-200 p-4 sm:p-6"
    >
      <Progress value={progress} className="h-2" />
      <p className="text-sm text-muted">Étape {currentStep + 1} sur {steps.length}</p>
      <h2 className="text-xl font-semibold">{steps[currentStep].title}</h2>

      {/* Étape 1 : Localisation & Caractéristiques */}
      {currentStep === 0 && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Agence</label>
              <select {...register("agencyId")} className="w-full h-10 rounded-full border border-gray-300 bg-white px-4 text-sm">
                <option value="">Sélectionner...</option>
                {agencies.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Titre</label>
              <Input {...register("title")} placeholder="Titre" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Type</label>
              <select {...register("type")} className="w-full h-10 rounded-full border border-gray-300 bg-white px-4 text-sm">
                <option value="APARTMENT">Appartement</option>
                <option value="HOUSE">Maison</option>
                <option value="HOTEL_ROOM">Chambre d'hôtel</option>
                <option value="VILLA">Villa</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Localité</label>
              <Input {...register("location")} placeholder="Ex: Abidjan" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Adresse</label>
              <div className="flex gap-2">
                <Input {...register("address")} placeholder="Adresse complète" className="flex-1" />
                <Button type="button" variant="outline" onClick={handleGeocode} disabled={geoLoading}>
                  {geoLoading ? "..." : "Géocoder"}
                </Button>
              </div>
            </div>
            <div className="flex gap-2">
              <div className="flex-1">
                <label className="block text-sm font-medium mb-1">Latitude</label>
                <Input type="number" step="any" {...register("latitude", { setValueAs: toNumber })} placeholder="5.36" />
              </div>
              <div className="flex-1">
                <label className="block text-sm font-medium mb-1">Longitude</label>
                <Input type="number" step="any" {...register("longitude", { setValueAs: toNumber })} placeholder="-4.01" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Surface (m²)</label>
              <Input type="number" {...register("area", { setValueAs: toNumber })} placeholder="120" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Chambres</label>
              <Input type="number" {...register("bedrooms", { setValueAs: toNumber })} placeholder="2" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Salles de bain</label>
              <Input type="number" {...register("bathrooms", { setValueAs: toNumber })} placeholder="1" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Équipements</label>
            <div className="flex flex-wrap gap-4">
              {["WiFi", "AC", "Parking", "Cuisine", "Piscine", "Gym", "Petit-déjeuner", "Jardin", "Terrasse"].map((a) => (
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
          <div>
            <label className="block text-sm font-medium mb-1">Description</label>
            <textarea
              {...register("description")}
              rows={4}
              className="w-full rounded-2xl border border-gray-300 px-4 py-2 text-sm"
              placeholder="Décrivez le bien..."
            />
          </div>
        </div>
      )}

      {/* Étape 2 : Photos & Prix */}
      {currentStep === 1 && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Prix par nuit (XOF)</label>
              <Input type="number" {...register("pricePerNight", { setValueAs: toNumber })} placeholder="25000" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Prix par mois (XOF)</label>
              <Input type="number" {...register("pricePerMonth", { setValueAs: toNumber })} placeholder="350000" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Caution (nombre de mois)</label>
              <Input type="number" min={0} {...register("depositMonths", { setValueAs: toNumber })} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Avance (nombre de mois)</label>
              <Input type="number" min={0} {...register("advanceMonths", { setValueAs: toNumber })} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Frais d'agence (XOF)</label>
              <Input type="number" min={0} {...register("agencyFee", { setValueAs: toNumber })} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Note sanitaire (1-5)</label>
              <Input type="number" min={1} max={5} {...register("sanitaryScore", { setValueAs: toNumber })} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Commentaire sanitaire</label>
              <Input {...register("sanitaryComment")} placeholder="Ex: Très bon état" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Date du contrôle</label>
              <Input type="date" {...register("sanitaryControlDate")} />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Photos</label>
            {initialData?.photos?.length > 0 && (
              <p className="mb-2 text-sm text-amber-800">Ajouter de nouvelles photos remplace toutes les photos actuelles.</p>
            )}
            <FileUpload
              onUpload={(files) => setUploadedFiles((prev) => [...prev, ...files])}
              existingFiles={initialData?.photos?.map((p: any) => ({ url: p.url, id: p.id })) || []}
            />
          </div>
        </div>
      )}

      {/* Étape 3 : Disponibilités & Publication */}
      {currentStep === 2 && (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Jours indisponibles</label>
            <Calendar
              mode="multiple"
              selected={unavailableDates}
              onDayClick={(day) => {
                if (unavailableDates.some((d) => d.toDateString() === day.toDateString())) {
                  setUnavailableDates((prev) => prev.filter((d) => d.toDateString() !== day.toDateString()));
                } else {
                  setUnavailableDates((prev) => [...prev, day]);
                }
              }}
              locale={fr}
              className="rounded-2xl border"
            />
          </div>
          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2">
              <input type="checkbox" {...register("published")} />
              <span className="text-sm">Publier (visible sur le site)</span>
            </label>
          </div>
        </div>
      )}

      {/* Navigation entre étapes */}
      <div className="flex justify-between pt-4 border-t">
        <Button type="button" variant="outline" onClick={prevStep} disabled={currentStep === 0}>
          Précédent
        </Button>
        {currentStep < steps.length - 1 ? (
          <Button type="button" onClick={nextStep}>
            Suivant
          </Button>
        ) : (
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Enregistrement..." : initialData ? "Modifier" : "Créer le bien"}
          </Button>
        )}
      </div>
    </form>
  );
}