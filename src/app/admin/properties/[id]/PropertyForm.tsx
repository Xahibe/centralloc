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
import { LocateFixed } from "lucide-react";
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

/** Midi UTC : le jour choisi reste le même à Lomé, à Cotonou et sur le serveur. */
const dayStamp = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}T12:00:00.000Z`;

const AMENITIES = ["WiFi", "AC", "Parking", "Cuisine", "Piscine", "Gym", "Petit-déjeuner", "Jardin", "Terrasse"];

const STEP_OF: Record<string, number> = { pricePerNight: 1, pricePerMonth: 1, depositMonths: 1, advanceMonths: 1, agencyFee: 1, sanitaryScore: 1 };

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
  const [removedPhotoIds, setRemovedPhotoIds] = useState<string[]>([]);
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

      removedPhotoIds.forEach((id) => formData.append("removedPhotoIds", id));
      unavailableDates.forEach((date) => formData.append("unavailableDates", dayStamp(date)));

      const method = initialData ? "PUT" : "POST";
      const url = initialData
        ? `/api/admin/properties/${initialData.id}`
        : "/api/admin/properties";

      const res = await fetch(url, {
        method,
        body: formData,
      });

      const responseData = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(res.status === 413 ? "Les photos sont trop lourdes. Envoyez-en moins à la fois." : responseData.error || "Rien n’a été enregistré. Réessayez.");
      }

      toast.success(initialData ? "Bien modifié." : "Bien créé.");
      if (responseData.failedPhotos) {
        toast.error(`${responseData.failedPhotos} photo(s) non envoyée(s). Rouvrez le bien pour les ajouter.`);
      }
      router.push("/admin/properties");
      router.refresh();
    } catch (error: any) {
      toast.error(error?.message === "Failed to fetch" ? "Pas de connexion. Votre saisie est gardée, réessayez." : error?.message || "Échec de l'opération.");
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
        toast.success("Adresse située sur la carte.");
      } else {
        toast.error("Adresse introuvable. Essayez « Je suis sur place ».");
      }
    } catch {
      toast.error("La recherche d’adresse n’a pas répondu. Réessayez.");
    } finally {
      setGeoLoading(false);
    }
  };

  const locate = () => {
    if (!navigator.geolocation) return toast.error("La position n’est pas disponible sur cet appareil.");
    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setValue("latitude", Number(coords.latitude.toFixed(6)));
        setValue("longitude", Number(coords.longitude.toFixed(6)));
        toast.success(`Position enregistrée, à ${Math.round(coords.accuracy)} m près.`);
        setGeoLoading(false);
      },
      () => {
        toast.error("Position refusée ou introuvable. Autorisez la localisation, puis réessayez.");
        setGeoLoading(false);
      },
      { enableHighAccuracy: true, timeout: 20_000 }
    );
  };

  const amenities = watch("amenities") || [];
  const amenityChoices = [...new Set([...AMENITIES, ...(initialData?.amenities ?? [])])] as string[];
  const existingPhotos = (initialData?.photos ?? []).filter((p: any) => !removedPhotoIds.includes(p.id));

  const goTo = (step: number) => {
    setCurrentStep(step);
    window.scrollTo({ top: 0 });
  };
  const nextStep = () => goTo(Math.min(currentStep + 1, steps.length - 1));
  const prevStep = () => goTo(Math.max(currentStep - 1, 0));

  const progress = ((currentStep + 1) / steps.length) * 100;

  return (
    <form
      onSubmit={handleSubmit(handleFormSubmit, (invalid) => {
        // On ramène à la première étape à corriger au lieu de laisser chercher.
        setCurrentStep(Math.min(...Object.keys(invalid).map((k) => STEP_OF[k] ?? 0)));
        toast.error(Object.values(invalid).map((e: any) => e?.message).filter(Boolean).join(" · ") || "Vérifiez les champs.");
      })}
      className="space-y-6 rounded-2xl border border-zinc-200 bg-white p-4 sm:p-6 max-sm:[&_input:not([type=checkbox])]:h-12 max-sm:[&_input]:text-base max-sm:[&_select]:h-12 max-sm:[&_select]:text-base max-sm:[&_textarea]:text-base"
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
                <Button type="button" variant="outline" onClick={handleGeocode} disabled={geoLoading} className="h-12 sm:h-10">
                  {geoLoading ? "…" : "Situer"}
                </Button>
              </div>
            </div>
            <Button type="button" variant="outline" onClick={locate} disabled={geoLoading} className="h-12 gap-2 self-end sm:h-10">
              <LocateFixed className="h-4 w-4 text-brand" aria-hidden /> {geoLoading ? "Recherche…" : "Je suis sur place"}
            </Button>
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
            <div className="flex flex-wrap gap-2">
              {amenityChoices.map((a) => (
                <label key={a} className="flex h-11 cursor-pointer items-center rounded-full border border-gray-300 px-4 text-sm font-medium has-[:checked]:border-ink has-[:checked]:bg-ink has-[:checked]:text-white has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand">
                  <input
                    type="checkbox"
                    className="sr-only"
                    checked={amenities.includes(a)}
                    onChange={(e) => setValue("amenities", e.target.checked ? [...amenities, a] : amenities.filter((x: string) => x !== a))}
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
            <FileUpload
              files={uploadedFiles}
              onChange={setUploadedFiles}
              existing={existingPhotos}
              onRemoveExisting={(id) => setRemovedPhotoIds((prev) => [...prev, id])}
            />
            {removedPhotoIds.length > 0 && (
              <p className="mt-2 text-sm text-muted">
                {removedPhotoIds.length} photo(s) retirée(s) à l’enregistrement.{" "}
                <button type="button" className="font-semibold text-brand" onClick={() => setRemovedPhotoIds([])}>Annuler</button>
              </p>
            )}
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
            <label className="flex min-h-12 items-center gap-3">
              <input type="checkbox" {...register("published")} className="h-6 w-6 accent-[#C2410C]" />
              <span className="font-medium">Publier (visible sur le site)</span>
            </label>
          </div>
        </div>
      )}

      {/* Navigation entre étapes */}
      <div className="flex justify-between gap-3 border-t border-zinc-200 bg-white pt-4 max-lg:fixed max-lg:inset-x-0 max-lg:bottom-0 max-lg:z-40 max-lg:p-4 max-lg:pb-[max(1rem,env(safe-area-inset-bottom))]">
        <Button type="button" variant="outline" onClick={prevStep} disabled={currentStep === 0} className="h-12 px-6 sm:h-10">
          Précédent
        </Button>
        {currentStep < steps.length - 1 ? (
          <Button key="next" type="button" onClick={nextStep} className="h-12 flex-1 shadow-none sm:h-10 lg:flex-none">
            Suivant
          </Button>
        ) : (
          <Button key="save" type="submit" disabled={isSubmitting} className="h-12 flex-1 shadow-none sm:h-10 lg:flex-none">
            {isSubmitting ? "Enregistrement..." : initialData ? "Enregistrer" : "Créer le bien"}
          </Button>
        )}
      </div>
    </form>
  );
}